<?php
include('db.php');

class Users
{
    private $id;
    private $email;
    private $password;
    private $name;
    private $lastname;
    private $db;

    function __construct($id = null, $email = '', $password = '', $name = '', $lastname = '')
    {
        $this->db = DB::getInstance();
        $this->id = $id;
        $this->email = $email;
        $this->password = $password;
        $this->name = $name;
        $this->lastname = $lastname;
    }

    function verifyMethod($method, $route)
    {
        switch ($method) {
            case 'GET':
                return $this->userLogin();

            case 'POST':
                if (empty($route[2])) {
                    return $this->userPost();
                } else {
                    return ['status' => 406];
                }

            case 'PUT':
                return $this->userPut();

            case 'DELETE':
                return $this->userDelete($route);

            default:
                return ['status' => 405];
        }
    }

    function userLogin()
    {
        $email = $_GET['email'] ?? '';
        $password = $_GET['password'] ?? '';

        if ($email === '' || $password === '') {
            return ['status' => 400, 'error' => 'Email и пароль обязательны'];
        }

        $sql = 'SELECT * FROM users WHERE email = :email LIMIT 1';
        $stmt = $this->db->prepare($sql);
        $stmt->bindValue(':email', $email);
        $stmt->execute();

        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($user && $user['password'] === $password) {
            return ['status' => 200, 'user' => $user];
        }

        return ['status' => 401, 'error' => 'Неверный email или пароль'];
    }

    function userPost()
    {
        $sql = 'INSERT INTO users (email, password, name, lastname)
                VALUES (:email, :password, :name, :lastname)';
        $stmt = $this->db->prepare($sql);
        $stmt->bindValue(':email', $this->email);
        $stmt->bindValue(':password', $this->password);
        $stmt->bindValue(':name', $this->name);
        $stmt->bindValue(':lastname', $this->lastname);

        if ($stmt->execute()) {
            $id = $this->db->lastInsertId();
            return [
                'status' => 201,
                'message' => 'Пользователь зарегистрирован',
                'user' => [
                    'id' => $id,
                    'email' => $this->email,
                    'name' => $this->name,
                    'lastname' => $this->lastname,
                ]
            ];
        }
        return ['status' => 400, 'error' => 'Ошибка регистрации'];
    }

    function userPut()
    {
        $sql = 'UPDATE users
                   SET email = :email, 
                       password = :password, 
                       name = :name, 
                       lastname = :lastname, 
                 WHERE id = :id';
        $stmt = $this->db->prepare($sql);
        $stmt->bindValue(':id', $this->id);
        $stmt->bindValue(':email', $this->email);
        $stmt->bindValue(':password', $this->password);
        $stmt->bindValue(':name', $this->name);
        $stmt->bindValue(':lastname', $this->lastname);

        if ($stmt->execute()) {
            return ['status' => 200];
        }
        return ['status' => 400];
    }

    function userDelete($route)
    {
        $id = $route[2] ?? null;
        if (!$id) return ['status' => 400, 'error' => 'ID required'];

        $sql = 'DELETE FROM users WHERE id = :id';
        $stmt = $this->db->prepare($sql);
        $stmt->bindValue(':id', $id);

        if ($stmt->execute()) {
            return ['status' => 200];
        }
        return ['status' => 400];
    }
}
