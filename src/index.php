<?php
/**
 * APB RichText: form-submission demo.
 *
 * Run it with the Dockerfile in the repository root:
 *   docker build -t apb-richtext .
 *   docker run --rm -p 8080:80 -v "$(pwd)/src:/var/www/html" apb-richtext
 * then open http://localhost:8080/
 */

declare(strict_types=1);

require_once __DIR__ . '/apb-richtext/apb-richtext.php';

$fields = ['description', 'delivery-notes'];
$submitted = $_SERVER['REQUEST_METHOD'] === 'POST';
$values = [];
foreach ($fields as $field) {
	$values[$field] = $submitted ? (string) ($_POST[$field] ?? '') : '';
}

function e(string $text): string
{
	return htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>APB RichText: PHP form demo</title>
<script src="apb-richtext/apb-richtext.js"></script>
<style>
	body { font: 15px/1.55 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #101828; max-width: 860px; margin: 32px auto; padding: 0 20px; }
	h1 { font-size: 26px; margin: 0 0 4px; }
	.lead { color: #475467; margin: 0 0 24px; }
	label { display: block; font-weight: 600; font-size: 13px; margin: 18px 0 6px; }
	.apb-richtext { min-height: 110px; }
	button[type=submit] { font: inherit; padding: 8px 16px; margin-top: 16px; border-radius: 8px; border: 1px solid #2563eb; background: #2563eb; color: #fff; cursor: pointer; }
	button[type=submit]:disabled { opacity: .5; cursor: not-allowed; }
	.result { margin-top: 28px; border: 1px solid #eaecf0; border-radius: 12px; padding: 4px 20px 16px; }
	.result h2 { font-size: 17px; }
	pre { background: #0f172a; color: #e2e8f0; padding: 10px 12px; border-radius: 8px; white-space: pre-wrap; word-break: break-word; font: 12px/1.5 ui-monospace, Consolas, monospace; }
	.rendered { border: 1px dashed #d0d5dd; border-radius: 8px; padding: 8px 12px; }
	.muted { color: #667085; font-size: 13px; }
</style>
</head>
<body>

<h1>PHP form demo</h1>
<p class="lead">The editors submit through a normal <code>POST</code>. The server receives each field under its own name and cleans it with <code>apb_richtext_clean()</code> before printing it.</p>

<form method="post">
	<label for="description">Description (max 300 characters)</label>
	<textarea class="apb-richtext" id="description" name="description" apb-charlimit="300"
		placeholder="Describe the shipment…"><?= e($values['description']) ?></textarea>

	<label for="delivery-notes">Delivery notes</label>
	<textarea class="apb-richtext" id="delivery-notes" name="delivery-notes" apb-charlimit="500"
		apb-toolbar="bold italic underline | ul ol" apb-counter="remaining"><?= e($values['delivery-notes']) ?></textarea>

	<button type="submit" class="apb-submit">Submit</button>
</form>

<?php if ($submitted): ?>
	<?php foreach ($fields as $field): ?>
		<?php $clean = apb_richtext_clean($values[$field]); ?>
		<section class="result">
			<h2>$_POST['<?= e($field) ?>']</h2>
			<p class="muted">Received (<?= strlen($values[$field]) ?> bytes)</p>
			<pre><?= e($values[$field]) ?></pre>
			<p class="muted">After apb_richtext_clean(), rendered</p>
			<div class="rendered"><?= $clean !== '' ? $clean : '<span class="muted">(empty)</span>' ?></div>
		</section>
	<?php endforeach; ?>
<?php endif; ?>

</body>
</html>
