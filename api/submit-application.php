<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

function respond(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, ['message' => 'Lejohet vetëm dërgimi i aplikimit me POST.']);
}

$payload = json_decode(file_get_contents('php://input'), true);
if (!is_array($payload)) {
    respond(400, ['message' => 'Të dhënat e dërguara nuk janë në format të vlefshëm.']);
}

$stringValue = static function (string $key) use ($payload): string {
    return isset($payload[$key]) && is_string($payload[$key])
        ? trim($payload[$key])
        : '';
};

$businessName = $stringValue('businessName');
$contactName = $stringValue('contactName');
$businessNumber = $stringValue('businessNumber');
$vatStatus = $stringValue('vatStatus');
$capital = $stringValue('capital');
$service = $stringValue('service');
$email = $stringValue('email');
$phone = $stringValue('phone');
$message = $stringValue('message');

$validCapitals = ['bi-small', 'bi-large', 'shpk-small', 'shpk-large'];
$validServices = [
    'Kontabilitet mujor',
    'Deklarime tatimore',
    'Pagat dhe stafi',
    'Këshillim për biznes',
    'Paketë e plotë',
];

if (
    strlen($businessName) < 2 || strlen($businessName) > 150 ||
    strlen($contactName) < 2 || strlen($contactName) > 150 ||
    !preg_match('/^\d{10}$/', $businessNumber) ||
    !in_array($vatStatus, ['yes', 'no', 'unknown'], true) ||
    !in_array($capital, $validCapitals, true) ||
    !in_array($service, $validServices, true) ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 254 ||
    strlen($phone) < 3 || strlen($phone) > 30 ||
    strlen($message) > 2000 ||
    ($payload['consent'] ?? false) !== true
) {
    respond(422, ['message' => 'Kontrolloni fushat e formularit dhe pajtimin për përdorimin e të dhënave.']);
}

$estimatedPrice = null;
if ($vatStatus !== 'unknown') {
    $estimatedPrice = ($vatStatus === 'yes' ? 120 : 70)
        + (substr($capital, -5) === 'large' ? 70 : 0);
}

try {
    require_once __DIR__ . '/db.php';
    $database = getDatabaseConnection();
    $statement = $database->prepare(
        'INSERT INTO applications
            (business_name, contact_name, business_number, vat_status, business_type,
             service, email, phone, message, estimated_price_eur, consent)
         VALUES
            (:business_name, :contact_name, :business_number, :vat_status, :business_type,
             :service, :email, :phone, :message, :estimated_price_eur, :consent)'
    );
    $statement->execute([
        ':business_name' => $businessName,
        ':contact_name' => $contactName,
        ':business_number' => $businessNumber,
        ':vat_status' => $vatStatus,
        ':business_type' => $capital,
        ':service' => $service,
        ':email' => $email,
        ':phone' => $phone,
        ':message' => $message !== '' ? $message : null,
        ':estimated_price_eur' => $estimatedPrice,
        ':consent' => 1,
    ]);
} catch (PDOException $exception) {
    error_log('Application database error: ' . $exception->getMessage());
    respond(500, ['message' => 'Aplikimi nuk u ruajt për shkak të një gabimi në server. Ju lutemi provoni më vonë.']);
}

$estimateMessage = $estimatedPrice === null
    ? 'Vlerësimi do të përcaktohet pas konfirmimit të statusit të TVSH-së.'
    : "Vlerësimi fillestar: {$estimatedPrice}€ / muaj.";
respond(201, ['message' => "Aplikimi u ruajt me sukses. {$estimateMessage}"]);
