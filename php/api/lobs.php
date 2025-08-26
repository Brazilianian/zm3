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
        if (isset($_GET['receiver_id'])) {
            $receiver_id = $_GET['receiver_id'];
            $stmt = $db->prepare("SELECT * FROM lobs WHERE receiver_id = :receiver_id");
            $stmt->bindParam(':receiver_id', $receiver_id);
            $stmt->execute();
            $lobs = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($lobs);
        } else {
            // Optional: get a single LOB by its own ID
            if (isset($_GET['id'])) {
                $id = $_GET['id'];
                $stmt = $db->prepare("SELECT * FROM lobs WHERE id = :id");
                $stmt->bindParam(':id', $id);
                $stmt->execute();
                $lob = $stmt->fetch(PDO::FETCH_ASSOC);
                echo json_encode($lob);
            }
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        $stmt = $db->prepare("INSERT INTO lobs (receiver_id, frequency, doa) VALUES (:receiver_id, :frequency, :doa)");
        $stmt->bindParam(':receiver_id', $data->receiverId);
        $stmt->bindParam(':frequency', $data->frequency);
        $stmt->bindParam(':doa', $data->doa);
        if ($stmt->execute()) {
            echo json_encode(['message' => 'LOB created successfully.']);
        } else {
            http_response_code(503);
            echo json_encode(['message' => 'Unable to create LOB.']);
        }
        break;

    case 'PUT':
        $id = $_GET['id'];
        $data = json_decode(file_get_contents("php://input"));
        $stmt = $db->prepare("UPDATE lobs SET frequency = :frequency, doa = :doa WHERE id = :id");
        $stmt->bindParam(':id', $id);
        $stmt->bindParam(':frequency', $data->frequency);
        $stmt->bindParam(':doa', $data->doa);
        if ($stmt->execute()) {
            echo json_encode(['message' => 'LOB updated successfully.']);
        } else {
            http_response_code(503);
            echo json_encode(['message' => 'Unable to update LOB.']);
        }
        break;

    case 'DELETE':
        $id = $_GET['id'];
        $stmt = $db->prepare("DELETE FROM lobs WHERE id = :id");
        $stmt->bindParam(':id', $id);
        if ($stmt->execute()) {
            echo json_encode(['message' => 'LOB deleted successfully.']);
        } else {
            http_response_code(503);
            echo json_encode(['message' => 'Unable to delete LOB.']);
        }
        break;
}
?>
