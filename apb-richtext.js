var mecount = 0;
var last_mutation;

const targetNode = document.documentElement;
const config = { 
	attributes: true,
	characterData: true,
	childList: true,
	subtree: true,
	attributeOldValue: true,
	characterDataOldValue: true 
};

const observer = new MutationObserver(function(mutations) {
	mutations.forEach(function(mutation) {
		last_mutation = mutation;
		last_mutation.addedNodes.forEach(function(nodes) {
			try {
				if(nodes.classList && nodes.classList.contains("apb-richtext")) {
					makeEditable();
				}
			} catch(err) {}
		});
	});
});

window.addEventListener('load', function() {
	makeEditable();
	observer.observe(targetNode, config);
});

function makeEditable() {

	var editors = document.getElementsByClassName("apb-richtext");
	mecount = editors.length;

	// Convert non P tags
	for(var i = 0; i < editors.length; i++) {

		var el = editors[i];

		if(el.id == undefined) el.id = "";
		if(el.name == undefined) el.name = "";

		if(el.tagName != "P") {

			var newe = document.createElement("p");

			for(var j = 0; j < el.classList.length; j++) {
				newe.classList.add(el.classList[j]);
			}

			newe.name = el.name != "" ? "edit-" + el.name : "edit-" + i;
			newe.id = el.id != "" ? "edit-" + el.id : "edit-" + i;

			newe.innerHTML = el.getAttribute("apb-preset") || "";

			if(!el.hasAttribute("apb-charlimit")) {
				newe.setAttribute("apb-charlimit", "1000");
			} else {
				newe.setAttribute("apb-charlimit", el.getAttribute("apb-charlimit"));
			}

			if(el.getAttribute("style")) {
				newe.setAttribute("style", el.getAttribute("style"));
			}

			if(el.hasAttribute("apb-btn-format-class")) {
				newe.setAttribute("apb-btn-format-class", el.getAttribute("apb-btn-format-class"));
			}

			if(el.hasAttribute("apb-on-paste-sanity")){
				newe.setAttribute("apb-on-paste-sanity", el.getAttribute("apb-on-paste-sanity"));
			}

			el.parentNode.replaceChild(newe, el);
		}
	}

	editors = document.getElementsByClassName("apb-richtext");

	for(var i = 0; i < editors.length; i++) {

		var el = editors[i];

		if(el.parentElement.className != "apb-richtext-parent") {

			el.contentEditable = true;

			if(el.style.height == "") {
				el.style.height = "auto";
				el.style.margin = "0";
			}

			// default border
			if(el.style.border == "" || el.style.border == "none") {
				el.style.border = "1px solid #ccc";
				el.style.padding = "8px";
				el.style.borderRadius = "4px";
			}

			var wrapper = document.createElement("div");
			wrapper.classList.add("apb-richtext-parent");

			var toolbar = document.createElement("div");
			toolbar.classList.add("apb-richtext-toolbar");
			toolbar.style.marginBottom = "5px";

			el.parentElement.insertBefore(wrapper, el);

			// create buttons
			var b_button = createButton("apb-richtext-bold","format_bold");
			var i_button = createButton("apb-richtext-italic","format_italic");
			var u_button = createButton("apb-richtext-underline","format_underlined");
			var ul_button = createButton("apb-richtext-unorderedlist","format_list_bulleted");
			var ol_button = createButton("apb-richtext-orderedlist","format_list_numbered");
			var indent_button = createButton("apb-richtext-indent","format_indent_increase");
			var outdent_button = createButton("apb-richtext-outdent","format_indent_decrease");

			var buttons = [b_button,i_button,u_button,ul_button,ol_button,indent_button,outdent_button];

			if(el.hasAttribute("apb-btn-format-class")) {
				var classes = el.getAttribute("apb-btn-format-class").split(/\s+/).filter(Boolean);
				buttons.forEach(function(btn){
					btn.classList.add.apply(btn.classList, classes);
				});
			}

			buttons.forEach(function(btn){ toolbar.appendChild(btn); });

			var input = document.createElement("input");
			input.type = "hidden";
			input.name = el.name.split("-")[1];
			input.id = el.id.split("-")[1];
			input.value = el.innerHTML;

			var charcount = document.createElement("span");
			charcount.style.float = "right";
			charcount.classList.add("apb-richtext-charcount");
			charcount.id = el.id + "-charcount";

			wrapper.appendChild(toolbar);
			wrapper.appendChild(el);
			wrapper.appendChild(charcount);
			wrapper.appendChild(input);
		}
	}

	attachEvents();
}

function createButton(cls,icon){
	var btn = document.createElement("button");
	btn.type="button";
	btn.classList.add(cls);
	btn.innerHTML='<i class="material-icons">'+icon+'</i>';
	btn.style.marginRight="4px";
	return btn;
}

function detectPasteType(html){

	if(!html) return "plaintext";

	if(html.includes("urn:schemas-microsoft-com") || html.includes("mso-")){
		return "msword";
	}

	if(html.includes("docs-internal-guid") || html.includes("id=\"docs-internal")){
		return "googledocs";
	}

	if(/<[^>]+>/.test(html)){
		return "html";
	}

	return "plaintext";
}

function sanitizeWord(html){

	return html
	.replace(/<!--.*?-->/gs,"")
	.replace(/class="Mso.*?"/gi,"")
	.replace(/style="[^"]*"/gi,"");
}

function sanitizeGoogleDocs(html){

	return html
	.replace(/id="docs-internal-guid.*?"/gi,"")
	.replace(/style="[^"]*"/gi,"");
}

function basicSanitize(html){

	return html
	.replace(/(style\=(?:'|")[^"]+(?:'|"))/ig,"")
	.replace(/<script[^>]*>.*?<\/script>/gi,"")
	.replace(/on\w+="[^"]*"/g,"");
}

function attachEvents(){

	var editors = document.getElementsByClassName("apb-richtext");

	for(var i=0;i<editors.length;i++){

		var el = editors[i];

		el.addEventListener('paste', function(e) {

			e.preventDefault();

			var html = e.clipboardData.getData('text/html');
			var text = e.clipboardData.getData('text/plain');

			var pasted = html || text;

			var type = detectPasteType(html);

			if(type === "msword"){
				pasted = sanitizeWord(pasted);
			}
			else if(type === "googledocs"){
				pasted = sanitizeGoogleDocs(pasted);
			}
			else{
				pasted = basicSanitize(pasted);
			}

			// custom developer sanitizer
			if(this.hasAttribute("apb-on-paste-sanity")){

				var fn = this.getAttribute("apb-on-paste-sanity");

				if(typeof window[fn] === "function"){
					pasted = window[fn](pasted,this,type);
				}
			}

			document.execCommand('insertHTML', false, pasted);

		});

		el.addEventListener('keyup', function() {

			document.getElementById(this.id.split("-")[1]).value = this.innerHTML;

			var charcounter = (Number(this.getAttribute("apb-charlimit")) - Number(this.innerText.length));

			var othercount = " | text:" + this.innerText.length + " | html:" + this.innerHTML.length;

			if(charcounter >= 0) {
				document.getElementById(this.id + "-charcount").innerHTML = charcounter + " remaining" + othercount;
				enableSubmit();
			} else {
				document.getElementById(this.id + "-charcount").style.color = "red";
				document.getElementById(this.id + "-charcount").innerHTML = charcounter + " exceeded" + othercount;
				disableSubmit();
			}
		});

		el.addEventListener('keydown', function(e) {
			var evtobj = window.event? event : e;
			if(evtobj.keyCode == 9) {
				if(evtobj.shiftKey) {
					e.preventDefault();
					document.execCommand("outdent");
				} else {
					e.preventDefault();
					document.execCommand("indent");   
				}
			}
		});
	}

	bindButton("apb-richtext-bold","bold");
	bindButton("apb-richtext-italic","italic");
	bindButton("apb-richtext-underline","underline");
	bindButton("apb-richtext-unorderedlist","insertUnorderedList");
	bindButton("apb-richtext-orderedlist","insertOrderedList");
	bindButton("apb-richtext-indent","indent");
	bindButton("apb-richtext-outdent","outdent");
}

function bindButton(cls,cmd){
	var btns=document.getElementsByClassName(cls);
	for(var i=0;i<btns.length;i++){
		btns[i].addEventListener('click',function(){
			document.execCommand(cmd);
		});
	}
}

function disableSubmit() {
	for(var i = 0; i < document.getElementsByClassName("apb-submit").length; i++) {
		document.getElementsByClassName("apb-submit")[i].disabled = true;
	}
}

function enableSubmit() {
	for(var i = 0; i < document.getElementsByClassName("apb-submit").length; i++) {
		document.getElementsByClassName("apb-submit")[i].disabled = false;
	}
}

function loadGoogleIcons () {

	var ss = document.styleSheets;

	for (var i = 0, max = ss.length; i < max; i++) {
		if (ss[i].href == "https://fonts.googleapis.com/icon?family=Material+Icons") return;
	}

	var link = document.createElement("link");
	link.rel = "stylesheet";
	link.href = "https://fonts.googleapis.com/icon?family=Material+Icons";

	document.getElementsByTagName("head")[0].appendChild(link);
}

loadGoogleIcons();