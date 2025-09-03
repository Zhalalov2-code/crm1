<?php

include('db.php');

class Clients
{
    private $id;
    private $name;
    private $email;
    private $phone;
    private $created_at;
    private $db;

    function __construct($id = null, $name = '', $email = '', $phone = '', $created_at = null)
    {
        $this->db = DB::getInstance();
        $this->id = $id;
        $this->name = $name;
        $this->email = $email;
        $this->phone = $phone;
        $this->created_at = $created_at;
    }

    function verifyMethod($method, $route){
        switch($method){
            case 'GET':
                return $this->clientsGet();
                break;
            case 'POST':
                if (empty($route[2])) {
                    return $this->clientsPost();
                }else{
                    return ['status' => 404];
                }
                break;
            case 'PUT':
                return $this->clientsPut();
                break;
            case 'DELETE':
                return $this->clientsDelete($route);
                break;
            default:
                return ['status' => 405];
                break;
        }
    }

    function clientsGet(){
        $sql = 'SELECT * FROM clients';
        $stmt = $this->db->prepare($sql);
        $stmt->execute();
        if($stmt->rowCount() > 0){
            $row = $stmt->fetchAll(PDO::FETCH_ASSOC);
            header('Access-Control-Allow-Origin: *');
            return ['status' => 200, 'clients' => $row];
        }else{
            return ['status' => 404];
        }
    }

    function clientsPost(){
        if ($this->name === '' || $this->email === '' || $this->phone === '') {
            return ['status' => 400, 'error' => 'Имя, email и телефон обязательны'];
        }
        $sql = 'INSERT INTO clients (name, email, phone) VALUES (:name, :email, :phone)';
        $stmt = $this->db->prepare($sql);
        $stmt->bindValue(':name', $this->name);
        $stmt->bindValue(':email', $this->email);
        $stmt->bindValue(':phone', $this->phone);
        
        if ($stmt->execute()) {
            return [
                'status' => 201,    
                'message' => 'Клиент успешно добавлен',
                'client' => [
                    'id' => $this->db->lastInsertId(),
                    'name' => $this->name,
                    'email' => $this->email,
                    'phone' => $this->phone,
                ]
            ];
        }else{
            return ['status' => 400, 'error' => 'Ошибка добавления клиента'];
        }
    }

    function clientsPut(){
        $sql = 'UPDATE clients SET name = :name, email = :email, phone = :phone WHERE id = :id';
        $stmt = $this->db->prepare($sql);
        $stmt->bindValue(':name', $this->name);
        $stmt->bindValue(':email', $this->email);
        $stmt->bindValue(':phone', $this->phone);
        $stmt->bindValue(':id', $this->id);
        if ($stmt->execute()) {
            return ['status' => 200, 'message' => 'Клиент успешно обновлен'];
        }else{
            return ['status' => 400, 'error' => 'Ошибка обновления клиента'];
        }
    }

    function clientsDelete($route){
        $id = $route[2] ?? null;
        if (!$id) return ['status' => 400, 'error' => 'ID required'];
        
        $sql = 'DELETE FROM clients WHERE id = :id';
        $stmt = $this->db->prepare($sql);
        $stmt->bindValue(':id', $id);
        if ($stmt->execute()) {
            return ['status' => 200, 'message' => 'Клиент успешно удален'];
        }else{
            return ['status' => 400, 'error' => 'Ошибка удаления клиента'];
        }
    }
}