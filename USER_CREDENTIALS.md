# User Credentials

## All Users and Passwords

### Admin Users (Full Access)
1. **admin@fsdh.com** / **Admin123!**
   - Role: Admin
   - Permissions: approve_instructions, manage_users, view_all, manage_settings
   - Can access: All features including Authorization Queue and User Management

### Checker Users (Can Approve Instructions)
2. **checker@fsdh.com** / **Checker123!**
   - Role: Checker
   - Permissions: approve_instructions, view_all
   - Can access: Authorization Queue, can approve/reject instructions

3. **ezinne.elele@fsdh.com** / **Ezinne123!**
   - Role: Checker
   - Permissions: approve_instructions, view_all
   - Can access: Authorization Queue, can approve/reject instructions

### Maker Users (Cannot Approve)
4. **maker@fsdh.com** / **Maker123!**
   - Role: Maker
   - Permissions: create_trades, view_trades
   - Cannot access: Authorization Queue

5. **aliu.muibi@fsdh.com** / **Aliu123!**
   - Role: Maker
   - Permissions: create_trades, view_trades
   - Cannot access: Authorization Queue

### Viewer Users (Read Only)
6. **viewer@fsdh.com** / **viewer123**
   - Role: Viewer
   - Permissions: None (read-only access)
   - Cannot access: Authorization Queue, User Management

## Quick Reference

| Email | Password | Role | Can Approve? |
|-------|----------|------|--------------|
| admin@fsdh.com | Admin123! | Admin | ✅ Yes |
| checker@fsdh.com | Checker123! | Checker | ✅ Yes |
| ezinne.elele@fsdh.com | Ezinne123! | Checker | ✅ Yes |
| maker@fsdh.com | Maker123! | Maker | ❌ No |
| aliu.muibi@fsdh.com | Aliu123! | Maker | ❌ No |
| viewer@fsdh.com | viewer123 | Viewer | ❌ No |

## Notes

- Users with **approve_instructions** permission can access the Authorization Queue
- Admin users can manage all users and permissions through the User Management page
- All passwords follow the pattern: `[Name]123!` or `[Role]123!`
- After seeding, run `npm run seed` in the backend directory to create these users

