# Security Specification: CraveDash

## Data Invariants
1. A user can only access and modify their own profile and orders.
2. Orders belong to a user and a restaurant; they cannot exist without these IDs.
3. Restaurant data and menus are public for reading but protected for writing.
4. Ratings must be between 1 and 5.
5. Order status can only be updated by admins after creation (simplification for this turn).

## The Dirty Dozen Payloads (Target: DENIED)

1. **Identity Theft (User Profile)**: Auth user A trying to write to `/users/userB`.
2. **Account Takeover**: Auth user A trying to change the `email` of `/users/userA` to someone else's email.
3. **Menu Vandalism**: Unauthenticated user trying to delete a restaurant.
4. **Price Manipulation**: Auth user A trying to update the price of a MenuItem in `/restaurants/rest1/menuItems/item1`.
5. **Order Injection**: Auth user A trying to create an order for user B.
6. **Status Forgery**: Auth user A trying to update their order status from `preparing` to `delivered`.
7. **Negative Rating**: Trying to submit a review with `rating: -1`.
8. **Rating Bloat**: Trying to submit a review with `rating: 100`.
9. **Fake Review**: Auth user A trying to submit a review with `userId: userB`.
10. **Resource Poisoning**: Trying to create a restaurant with a 1MB string for the `name`.
11. **Shadow Address**: Trying to add a field `isVerifiedAdmin: true` to a user profile update.
12. **Orphaned Order**: Trying to create an order with a non-existent `restaurantId` (if relational check enabled).

## Test Runner (firestore.rules.test.ts)
(To be implemented if environment supports jest/testing, otherwise simulated via logic audit).
