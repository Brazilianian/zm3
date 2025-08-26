<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../config/database.php';

$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            $id = $_GET['id'];
            $stmt = $db->prepare("SELECT * FROM receivers WHERE id = :id");
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            $receiver = $stmt->fetch(PDO::FETCH_ASSOC);
            echo json_encode($receiver);
        } else {
            $stmt = $db->query("SELECT * FROM receivers");
            $receivers = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($receivers);
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        $stmt = $db->prepare("INSERT INTO receivers (name, latitude, longitude) VALUES (:name, :latitude, :longitude)");
        $stmt->bindParam(':name', $data->name);
        $stmt->bindParam(':latitude', $data->latitude);
        $stmt->bindParam(':longitude', $data->longitude);
        if ($stmt->execute()) {
            echo json_encode(['message' => 'Receiver created successfully.']);
        } else {
            http_response_code(503);
            echo json_encode(['message' => 'Unable to create receiver.']);
        }
        break;

    case 'PUT':
        $id = $_GET['id'];
        $data = json_decode(file_get_contents("php://input"));
        $stmt = $db->prepare("UPDATE receivers SET name = :name, latitude = :latitude, longitude = :longitude WHERE id = :id");
        $stmt->bindParam(':id', $id);
        $stmt->bindParam(':name', $data->name);
        $stmt->bindParam(':latitude', $data->latitude);
        $stmt->bindParam(':longitude', $data->longitude);
        if ($stmt->execute()) {
            echo json_encode(['message' => 'Receiver updated successfully.']);
        } else {
            http_response_code(503);
            echo json_encode(['message' => 'Unable to update receiver.']);
        }
        break;

    case 'DELETE':
        $id = $_GET['id'];
        // Also delete associated LOBs
        $stmt_lobs = $db->prepare("DELETE FROM lobs WHERE receiver_id = :id");
        $stmt_lobs->bindParam(':id', $id);
        $stmt_lobs->execute();

        $stmt = $db->prepare("DELETE FROM receivers WHERE id = :id");
        $stmt->bindParam(':id', $id);
        if ($stmt->execute()) {
            echo json_encode(['message' => 'Receiver deleted successfully.']);
        } else {
            http_response_code(503);
            echo json_encode(['message' => 'Unable to delete receiver.']);
        }
        break;
}
?>
