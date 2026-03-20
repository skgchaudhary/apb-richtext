<!DOCTYPE html>

<html lang="en">
<head>

<meta charset="UTF-8">
<title>APB RichText Demo</title>

<script src="apb-richtext/apb-richtext.js"></script>

<style>

body{
    font-family: Arial, sans-serif;
    max-width: 800px;
    margin: 40px auto;
}

.apb-richtext{
    min-height:120px;
}

.apb-richtext-toolbar button{
    cursor:pointer;
}

.apb-submit{
    margin-top:15px;
    padding:8px 14px;
}

</style>

</head>

<body>

<h1>APB RichText Demo</h1>

<p>
This demo shows the rich text editor with custom paste sanitization.
</p>

<form>

<p
 class="apb-richtext"
 name="description"
 apb-charlimit="500"
 apb-on-paste-sanity="cleanPaste">
</p>

<button class="apb-submit">
Submit
</button>

</form>

<script>

function cleanPaste(html,type){

    // remove images
    html = html.replace(/<img[^>]*>/gi,"");

    // remove links
    html = html.replace(/<a[^>]*>/gi,"")
               .replace(/<\/a>/gi,"");

    return html;
}

</script>

</body>
</html>
