# Iya-Femi Database Schema Reference

## Collections

### users
- name, email (unique), phone, password (hashed), role (customer|admin), address
- timestamps: createdAt, updatedAt

### foods
- name, description, price, category, image, available, featured, prepTime
- categories: Rice, Swallow, Soup, Grills, Drinks, Snacks, Combo

### orders
- user (ref), customerName, customerPhone, customerEmail, deliveryAddress
- items[{ food, name, price, quantity, image }]
- totalAmount, paymentMethod (paystack|cod), paymentStatus, paystackReference
- status: pending | preparing | out_for_delivery | delivered | cancelled
- statusHistory[{ status, timestamp }], notes

### messages (chat)
- sender (customer|admin|system), senderName, senderId, content, sessionId, read

## Seed Command
```bash
cd backend && npm run seed
```
