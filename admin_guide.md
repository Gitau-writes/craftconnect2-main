# CraftConnect Admin Panel Guide

## 1. Introduction

This guide provides a comprehensive overview of the CraftConnect Admin Panel. The panel is designed to give administrators full control over the platform, including user management, content moderation, and viewing key analytics.

## 2. Accessing the Admin Panel

To access the admin panel, you must log in with an account that has the 'admin' role. Once logged in, you will be automatically directed to the admin dashboard.

## 3. Dashboard / Analytics

The main dashboard provides a high-level overview of platform activity.

### 3.1. Key Statistics

The following statistics are displayed at the top of the dashboard:
- **Total Users:** The total number of registered users (buyers, artisans, and admins).
- **Total Products:** The total number of products listed on the platform.
- **Total Inquiries:** The total number of messages or inquiries sent between users.

### 3.2. Charts and Graphs

- **User Registrations:** A line chart showing the number of new user registrations over the last 7 days. This helps track platform growth.
- **Products by Category:** A bar chart showing the distribution of products across different categories. This provides insight into which categories are most popular.

## 4. User Management

The 'Manage Users' tab provides full CRUD (Create, Read, Update, Delete) functionality for all users on the platform.

### 4.1. Viewing Users

The main table displays a list of all users with their ID, Name, Email, and Role.

### 4.2. Editing a User

To edit a user:
1. Click the '✏️' (pencil) icon next to the user you wish to edit.
2. An 'Edit User' modal will appear.
3. Modify the user's Name, Email, Role, or Status (Active/Inactive).
4. Click 'Save Changes'.

### 4.3. Deactivating a User

For data integrity, users are not permanently deleted. Instead, they are deactivated, which prevents them from logging in.

To deactivate a user:
1. Click the '🗑️' (trash) icon next to the user.
2. A confirmation prompt will appear.
3. Confirm the action to deactivate the user. Their status will be updated to 'Inactive'.

## 5. Future Enhancements

This admin panel is the foundation for future administrative tools, which will include:
- Product Management (Approve, Edit, Delete Products)
- Category Management (Create, Edit, Delete Categories)
- Inquiry/Message Moderation
