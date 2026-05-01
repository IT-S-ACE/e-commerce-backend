# Manual Test Scenarios

Use a valid access token for each role in `Authorization: Bearer <token>`.

1. User reads products
   - `GET /products` returns active products only.
2. User tries to create product
   - `POST /products` as USER returns `403`.
3. Admin creates product
   - `POST /products` as ADMIN returns created product.
4. User adds product to cart
   - `POST /cart/items` with valid `productId` and `quantity > 0`.
5. User updates cart item quantity
   - `PATCH /cart/items/:itemId` with valid quantity.
6. User adds quantity above stock
   - `POST /cart/items` with too large quantity returns `409`.
7. Successful checkout
   - `POST /checkout` with `simulatePaymentFailure=false`.
8. Stock decreases after checkout
   - Check product `stockQuantity` after successful checkout.
9. Order is created after checkout
   - `GET /orders` includes new order.
10. Invoice is created after checkout
   - `GET /orders/:id/invoice` returns invoice.
11. Notification recorded after checkout
   - Verify notification row is created in `notification` table.
12. User accesses another user order
   - `GET /orders/:id` of different user returns `403`.
13. Admin reads all orders
   - `GET /admin/orders` returns all users orders.
14. Admin updates order status
   - `PATCH /admin/orders/:id/status` with enum status.
15. Admin updates inventory
   - `PATCH /admin/inventory/:productId` with `stockQuantity >= 0`.
16. Admin reads daily report
   - `GET /admin/reports/sales-daily?date=YYYY-MM-DD` returns aggregates.
