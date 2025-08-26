<?php
class Database {
    private $host = "db"; // Or "localhost"
    private $db_name = "my_php_app";
    private $username = "user"; // Your MySQL username
    private $password = "userpass"; // Your MySQL password
    public $conn;

    public function getConnection() {
        $this->conn = null;
        try {
            $this->conn = new PDO("mysql:host=" . $this->host . ";dbname=" . $this->db_name, $this->username, $this->password);
            $this->conn->exec("set names utf8");
        } catch(PDOException $exception) {
            echo "Connection error: " . $exception->getMessage();
        }
        return $this->conn;
    }
}
?>
