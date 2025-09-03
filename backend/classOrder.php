<?php

include('db.php');



class Order
{
    private $id;
    private $client_id;
    private $status;
    private $created_at;
    private $sum;
    private $description;
    private $db;

    function __construct($id = null, $client_id = null, $status = 'в обработке', $created_at = null, $sum = null, $description = '')
    {
        $this->db = DB::getInstance();
        $this->id = $id;
        $this->client_id = $client_id;
        $this->status = $status;
        $this->created_at = $created_at;
        $this->sum = $sum;
        $this->description = $description;
    }

    function verifyMethod($method, $route)
    {
        switch ($method) {
            case 'GET':
                return $this->getOrders();
                break;
            case 'POST':
                if (empty($route[2])) {
                    return $this->postOrders();
                } else {
                    return ['status' => 404];
                }
                break;
            case 'PUT':
                return $this->putOrders();
                break;
            case 'DELETE':
                return $this->deleteOrders($route);
                break;
            default:
                return ['status' => 405];
                break;
        }
    }

    function getOrders()
    {
        if ($this->client_id === null) {
            return ['status' => 400, 'error' => 'client_id обязателен'];
        }
        
        $sql = 'SELECT * FROM orders WHERE client_id = :client_id';
        $stmt = $this->db->prepare($sql);
        $stmt->bindValue(':client_id', $this->client_id);
        $stmt->execute();
        
        if ($stmt->rowCount() > 0) {
            $row = $stmt->fetchAll(PDO::FETCH_ASSOC);
            header('Access-Control-Allow-Origin: *');
            return ['status' => 200, 'orders' => $row];
        } else {
            return ['status' => 404, 'message' => 'Заказы не найдены'];
        }
    }

    function postOrders()
    {
        if ($this->client_id === null || $this->sum === null || $this->description === '') {
            return ['status' => 400, 'error' => 'client_id, sum и description обязательны'];
        }
        
        $sql = 'INSERT INTO orders (client_id, status, created_at, sum, description) VALUES (:client_id, :status, :created_at, :sum, :description)';
        $stmt = $this->db->prepare($sql);
        
        $stmt->bindValue(':client_id', $this->client_id);
        $stmt->bindValue(':status', $this->status);
        $stmt->bindValue(':created_at', $this->created_at);
        $stmt->bindValue(':sum', $this->sum);
        $stmt->bindValue(':description', $this->description);
        if ($stmt->execute()){
            $newId = $this->db->lastInsertId();
            
            return [
                'status' => 201,
                'message' => 'Заказ успешно добавлен',
                'order' => [
                    'id' => $newId,
                    'client_id' => $this->client_id,
                    'status' => $this->status,
                    'created_at' => $this->created_at,
                    'sum' => $this->sum,
                    'description' => $this->description,
                ]
                ];
        }else{  
            return ['status' => 400, 'error' => 'Ошибка при добавлении заказа'];
        }
    }

    function putOrders()
    {
        if ($this->id === null) {
            return ['status' => 400, 'error' => 'ID обязателен для обновления'];
        }
        
        $sql = 'UPDATE orders SET status = :status, sum = :sum, description = :description WHERE id = :id';
        $stmt = $this->db->prepare($sql);
        $stmt->bindValue(':id', $this->id);
        $stmt->bindValue(':status', $this->status);
        $stmt->bindValue(':sum', $this->sum);
        $stmt->bindValue(':description', $this->description);
        
        if ($stmt->execute()) {
            return ['status' => 200, 'message' => 'Заказ успешно обновлен'];
        } else {
            return ['status' => 400, 'error' => 'Ошибка обновления заказа'];
        }
    }

    function deleteOrders($route)
    {
        $id = $route[2] ?? null;
        
        if (!$id) {
            return ['status' => 400, 'error' => 'ID required'];
        }
        
        $sql = 'DELETE FROM orders WHERE id = :id';
        $stmt = $this->db->prepare($sql);
        $stmt->bindValue(':id', $id);
        
        if ($stmt->execute()) {
            return ['status' => 200, 'message' => 'Заказ успешно удален'];
        } else {
            return ['status' => 400, 'error' => 'Ошибка удаления заказа'];
        }
    }
}