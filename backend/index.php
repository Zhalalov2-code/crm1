<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: *');
header('Content-Type: application/json');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Max-Age: 86400');
error_reporting(E_ALL);

$route  = $_SERVER['REQUEST_URI'];
$method = $_SERVER['REQUEST_METHOD'];

$route  = substr($route, 1);
$route  = explode("?", $route);
$route  = explode("/", $route[0]);
$route  = array_diff($route, ['API_Restful', 'api']);
$route  = array_values($route);

$arr_json = null;



if (count($route) <= 3) {
    switch ($route[1] ?? null) {
        case 'users':
            include('classUsers.php');
       
            $user = new Users(
                $_REQUEST['id'] ?? null,
                $_REQUEST['email'] ?? '',
                $_REQUEST['password'] ?? '',
                $_REQUEST['name'] ?? '',
                $_REQUEST['lastname'] ?? ''
            );
            $arr_json = $user->verifyMethod($method, $route);
            break;
         case 'clients':
            include('classClients.php');
            
            $client = new Clients(
                $_REQUEST['id'] ?? ($route[2] ?? null),
                $_REQUEST['name'] ?? '',
                $_REQUEST['email'] ?? '',
                $_REQUEST['phone'] ?? '',
                $_REQUEST['created_at'] ?? null
            );
            $arr_json = $client->verifyMethod($method, $route);
            break;
        case 'orders':
            include('classOrder.php');

            $order = new Order(
                $_REQUEST['id'] ?? $route[2] ?? null,
                $_REQUEST['client_id'] ?? null,
                $_REQUEST['status'] ?? 'в обработке',
                $_REQUEST['created_at'] ?? null,
                $_REQUEST['sum'] ?? null,
                $_REQUEST['description'] ?? ''
            );
            $arr_json = $order->verifyMethod($method, $route);
            break;
        default:
            $arr_json = ['status' => 402, 'error' => 'Unknown endpoint'];
    }
} else {
    $arr_json = ['status' => 401, 'error' => 'Too many segments'];
}

echo json_encode($arr_json);