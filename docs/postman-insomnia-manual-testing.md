# Postman/Insomnia Manual Testing Guide

This guide maps the scenarios in `manual-test.md` to concrete requests you can run in Postman or Insomnia.

## 1) Setup

- Base URL: `http://localhost:3000`
- Create environment variables:
  - `baseUrl` = `http://localhost:3000`
  - `userEmail` = `user@example.com`
  - `userPassword` = `veryStrong1!`
  - `adminEmail` = `admin@example.com`
  - `adminPassword` = `veryStrong1!`
  - `userToken` = (set after sign-in)
  - `adminToken` = (set after sign-in)
  - `createdProductId` = (set from create product response)
  - `cartItemId` = (set from add to cart response)
  - `createdOrderId` = (set after checkout)

## 2) Authenticate and store tokens

1. `POST {{baseUrl}}/auth/sign-in` (admin)
   Body:
   ```json
   {
     "email": "{{adminEmail}}",
     "password": "{{adminPassword}}"
   }
   ```
   Save `accessToken` to `adminToken`.

2. `POST {{baseUrl}}/auth/sign-in` (user)
   Body:
   ```json
   {
     "email": "{{userEmail}}",
     "password": "{{userPassword}}"
   }
   ```
   Save `accessToken` to `userToken`.

## 3) Headers

- For USER endpoints:
  - `Authorization: Bearer {{userToken}}`
- For ADMIN endpoints:
  - `Authorization: Bearer {{adminToken}}`

## 4) Scenario mapping from manual-test.md

1. User reads products
   - `GET {{baseUrl}}/products`
   - Expect active products only.

2. User tries to create product
   - `POST {{baseUrl}}/products`
   - Header: user token
   - Expect `403`.

3. Admin creates product
   - `POST {{baseUrl}}/products`
   - Header: admin token
   - Body:
   ```json
   {
     "name": "Seed Test Product",
     "description": "Created from Postman manual test",
     "price": 49.99,
     "stockQuantity": 30,
     "isActive": true
   }
   ```
   - Expect `201`. Save `id` to `createdProductId`.

4. User adds product to cart
   - `POST {{baseUrl}}/cart/items`
   - Header: user token
   - Body:
   ```json
   {
     "productId": {{createdProductId}},
     "quantity": 2
   }
   ```
   - Expect success, save first item id to `cartItemId`.

5. User updates cart item quantity
   - `PATCH {{baseUrl}}/cart/items/{{cartItemId}}`
   - Header: user token
   - Body:
   ```json
   {
     "quantity": 3
   }
   ```

6. User adds quantity above stock
   - `POST {{baseUrl}}/cart/items`
   - Header: user token
   - Body with very large quantity (for example 999999)
   - Expect `409`.

7. Successful checkout
   - `POST {{baseUrl}}/checkout`
   - Header: user token
   - Body:
   ```json
   {
     "simulatePaymentFailure": false
   }
   ```
   - Expect order object. Save `id` to `createdOrderId`.

8. Stock decreases after checkout
   - `GET {{baseUrl}}/products/{{createdProductId}}`
   - Compare `stockQuantity` before vs after checkout.

9. Order is created after checkout
   - `GET {{baseUrl}}/orders`
   - Header: user token
   - Verify `createdOrderId` exists.

10. Invoice is created after checkout
   - `GET {{baseUrl}}/orders/{{createdOrderId}}/invoice`
   - Header: user token
   - Expect invoice payload.

11. Notification recorded after checkout
   - Check DB table `notification` manually.

12. User accesses another user order
   - With a different user token, call:
   - `GET {{baseUrl}}/orders/{{createdOrderId}}`
   - Expect `403`.

13. Admin reads all orders
   - `GET {{baseUrl}}/admin/orders`
   - Header: admin token
   - Expect all users orders.

14. Admin updates order status
   - `PATCH {{baseUrl}}/admin/orders/{{createdOrderId}}/status`
   - Header: admin token
   - Body:
   ```json
   {
     "status": "CANCELLED"
   }
   ```

15. Admin updates inventory
   - `PATCH {{baseUrl}}/admin/inventory/{{createdProductId}}`
   - Header: admin token
   - Body:
   ```json
   {
     "stockQuantity": 100
   }
   ```

16. Admin reads daily report
   - `GET {{baseUrl}}/admin/reports/sales-daily?date=2026-04-25`
   - Header: admin token
   - Expect aggregate metrics.

## 5) Optional Postman Tests snippets

For requests where you expect 200:

```javascript
pm.test('Status is success', function () {
  pm.expect(pm.response.code).to.be.oneOf([200, 201]);
});
```

For unauthorized/forbidden checks:

```javascript
pm.test('Status is 403', function () {
  pm.response.to.have.status(403);
});
```
