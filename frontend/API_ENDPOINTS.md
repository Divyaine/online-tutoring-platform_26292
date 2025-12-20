# Online Tutoring Platform - API Endpoints Documentation

## Base URL
```
http://localhost:8080/api
```

## Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

The token is obtained from the login/register endpoints.

---

## Authentication Endpoints (`/api/auth`)

### 1. Register User
**POST** `/api/auth/register`

**Request Body:**
```json
{
  "username": "string (required)",
  "email": "string (required, valid email)",
  "password": "string (required)",
  "firstName": "string (required)",
  "lastName": "string (required)",
  "phoneNumber": "string (optional)",
  "locationId": "number (optional)"
}
```

**Response:** `200 OK`
```json
{
  "token": "jwt-token-string",
  "type": "Bearer",
  "username": "string",
  "email": "string",
  "requiresTwoFactor": false
}
```

---

### 2. Login
**POST** `/api/auth/login`

**Request Body:**
```json
{
  "username": "string (required)",
  "password": "string (required)",
  "twoFactorCode": "string (optional, if 2FA enabled)"
}
```

**Response:** `200 OK`
```json
{
  "token": "jwt-token-string",
  "type": "Bearer",
  "username": "string",
  "email": "string",
  "requiresTwoFactor": false
}
```

---

### 3. Request Password Reset
**POST** `/api/auth/password-reset/request`

**Request Body:**
```json
{
  "email": "string (required, valid email)"
}
```

**Response:** `200 OK`
```
"Password reset email sent"
```

---

### 4. Confirm Password Reset
**POST** `/api/auth/password-reset/confirm`

**Request Body:**
```json
{
  "token": "string (required, reset token from email)",
  "newPassword": "string (required)"
}
```

**Response:** `200 OK`
```
"Password reset successfully"
```

---

## User Endpoints (`/api/users`)

### 1. Get All Users (Paginated)
**GET** `/api/users?page=0&size=10&sort=id`

**Authorization:** ADMIN only

**Query Parameters:**
- `page` (optional): Page number (default: 0)
- `size` (optional): Page size (default: 10)
- `sort` (optional): Sort field (default: id)

**Response:** `200 OK`
```json
{
  "content": [
    {
      "id": 1,
      "username": "string",
      "email": "string",
      "firstName": "string",
      "lastName": "string",
      "phoneNumber": "string",
      "enabled": true,
      "twoFactorEnabled": false,
      "location": { ... },
      "roles": [ ... ],
      "createdAt": "2024-01-01T00:00:00",
      "updatedAt": "2024-01-01T00:00:00"
    }
  ],
  "totalElements": 100,
  "totalPages": 10,
  "size": 10,
  "number": 0
}
```

---

### 2. Get User by ID
**GET** `/api/users/{id}`

**Authorization:** ADMIN or the user themselves

**Response:** `200 OK`
```json
{
  "id": 1,
  "username": "string",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "phoneNumber": "string",
  "enabled": true,
  "twoFactorEnabled": false,
  "location": { ... },
  "roles": [ ... ],
  "createdAt": "2024-01-01T00:00:00",
  "updatedAt": "2024-01-01T00:00:00"
}
```

---

### 3. Create User
**POST** `/api/users`

**Authorization:** ADMIN only

**Request Body:**
```json
{
  "username": "string",
  "email": "string",
  "password": "string",
  "firstName": "string",
  "lastName": "string",
  "phoneNumber": "string",
  "locationId": 1,
  "enabled": true,
  "twoFactorEnabled": false
}
```

**Response:** `200 OK` - Returns created User object

---

### 4. Update User
**PUT** `/api/users/{id}`

**Authorization:** ADMIN or the user themselves

**Request Body:**
```json
{
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "phoneNumber": "string",
  "locationId": 1
}
```

**Response:** `200 OK` - Returns updated User object

---

### 5. Delete User
**DELETE** `/api/users/{id}`

**Authorization:** ADMIN only

**Response:** `200 OK` (no content)

---

### 6. Get Users by Province Code
**GET** `/api/users/province/code/{provinceCode}`

**Response:** `200 OK` - Returns array of User objects

---

### 7. Get Users by Province Name
**GET** `/api/users/province/name/{provinceName}`

**Response:** `200 OK` - Returns array of User objects

---

### 8. Get Users by Province Code (Paginated)
**GET** `/api/users/province/code/{provinceCode}/page?page=0&size=10`

**Response:** `200 OK` - Returns paginated User objects

---

### 9. Get Users by Province Name (Paginated)
**GET** `/api/users/province/name/{provinceName}/page?page=0&size=10`

**Response:** `200 OK` - Returns paginated User objects

---

### 10. Get Users by Location ID
**GET** `/api/users/location/{locationId}`

**Response:** `200 OK` - Returns array of User objects

---

## Course Endpoints (`/api/courses`)

### 1. Get All Courses (Paginated)
**GET** `/api/courses?page=0&size=10&sort=id`

**Query Parameters:**
- `page` (optional): Page number
- `size` (optional): Page size
- `sort` (optional): Sort field

**Response:** `200 OK`
```json
{
  "content": [
    {
      "id": 1,
      "title": "string",
      "description": "string",
      "tutor": { ... },
      "subject": "string",
      "level": "string",
      "price": 100.00,
      "duration": 10,
      "active": true,
      "createdAt": "2024-01-01T00:00:00",
      "updatedAt": "2024-01-01T00:00:00"
    }
  ],
  "totalElements": 50,
  "totalPages": 5
}
```

---

### 2. Get Active Courses (Paginated)
**GET** `/api/courses/active?page=0&size=10`

**Response:** `200 OK` - Returns paginated Course objects (only active courses)

---

### 3. Get Course by ID
**GET** `/api/courses/{id}`

**Response:** `200 OK` - Returns Course object

**Response:** `404 Not Found` - If course doesn't exist

---

### 4. Create Course
**POST** `/api/courses`

**Authorization:** TUTOR or ADMIN

**Request Body:**
```json
{
  "title": "string (required)",
  "description": "string",
  "tutor": { "id": 1 },
  "subject": "string",
  "level": "string",
  "price": 100.00,
  "duration": 10,
  "active": true
}
```

**Response:** `200 OK` - Returns created Course object

---

### 5. Update Course
**PUT** `/api/courses/{id}`

**Authorization:** TUTOR or ADMIN

**Request Body:**
```json
{
  "title": "string",
  "description": "string",
  "subject": "string",
  "level": "string",
  "price": 100.00,
  "duration": 10,
  "active": true
}
```

**Response:** `200 OK` - Returns updated Course object

**Response:** `404 Not Found` - If course doesn't exist

---

### 6. Delete Course
**DELETE** `/api/courses/{id}`

**Authorization:** TUTOR or ADMIN

**Response:** `200 OK` (no content)

**Response:** `404 Not Found` - If course doesn't exist

---

### 7. Get Courses by Tutor ID
**GET** `/api/courses/tutor/{tutorId}`

**Response:** `200 OK` - Returns array of Course objects

---

### 8. Get Courses by Subject
**GET** `/api/courses/subject/{subject}`

**Response:** `200 OK` - Returns array of Course objects

---

## Enrollment Endpoints (`/api/enrollments`)

### 1. Get All Enrollments
**GET** `/api/enrollments`

**Authorization:** ADMIN only

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "user": { ... },
    "course": { ... },
    "status": "ACTIVE",
    "enrolledAt": "2024-01-01T00:00:00",
    "completedAt": null
  }
]
```

---

### 2. Get Enrollment by ID
**GET** `/api/enrollments/{id}`

**Response:** `200 OK` - Returns Enrollment object

**Response:** `404 Not Found` - If enrollment doesn't exist

---

### 3. Create Enrollment
**POST** `/api/enrollments`

**Authorization:** STUDENT or ADMIN

**Request Body:**
```json
{
  "user": { "id": 1 },
  "course": { "id": 1 },
  "status": "ACTIVE"
}
```

**Response:** `200 OK` - Returns created Enrollment object

**Response:** `400 Bad Request` - If user is already enrolled in the course

---

### 4. Update Enrollment
**PUT** `/api/enrollments/{id}`

**Authorization:** STUDENT or ADMIN

**Request Body:**
```json
{
  "status": "COMPLETED"
}
```

**Note:** If status is set to "COMPLETED", `completedAt` is automatically set to current timestamp.

**Response:** `200 OK` - Returns updated Enrollment object

**Response:** `404 Not Found` - If enrollment doesn't exist

---

### 5. Delete Enrollment
**DELETE** `/api/enrollments/{id}`

**Authorization:** STUDENT or ADMIN

**Response:** `200 OK` (no content)

**Response:** `404 Not Found` - If enrollment doesn't exist

---

### 6. Get Enrollments by User ID
**GET** `/api/enrollments/user/{userId}`

**Response:** `200 OK` - Returns array of Enrollment objects

---

### 7. Get Enrollments by Course ID
**GET** `/api/enrollments/course/{courseId}`

**Response:** `200 OK` - Returns array of Enrollment objects

---

### 8. Get Enrollments by User ID (Paginated)
**GET** `/api/enrollments/user/{userId}/page?page=0&size=10`

**Response:** `200 OK` - Returns paginated Enrollment objects

---

## Session Endpoints (`/api/sessions`)

### 1. Get All Sessions
**GET** `/api/sessions`

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "course": { ... },
    "title": "string",
    "description": "string",
    "startTime": "2024-01-01T10:00:00",
    "endTime": "2024-01-01T11:00:00",
    "meetingLink": "string",
    "recordingLink": "string",
    "status": "SCHEDULED",
    "createdAt": "2024-01-01T00:00:00",
    "updatedAt": "2024-01-01T00:00:00"
  }
]
```

---

### 2. Get Session by ID
**GET** `/api/sessions/{id}`

**Response:** `200 OK` - Returns Session object

**Response:** `404 Not Found` - If session doesn't exist

---

### 3. Create Session
**POST** `/api/sessions`

**Authorization:** TUTOR or ADMIN

**Request Body:**
```json
{
  "course": { "id": 1 },
  "title": "string (required)",
  "description": "string",
  "startTime": "2024-01-01T10:00:00 (required)",
  "endTime": "2024-01-01T11:00:00 (required)",
  "meetingLink": "string",
  "recordingLink": "string",
  "status": "SCHEDULED"
}
```

**Response:** `200 OK` - Returns created Session object

---

### 4. Update Session
**PUT** `/api/sessions/{id}`

**Authorization:** TUTOR or ADMIN

**Request Body:**
```json
{
  "title": "string",
  "description": "string",
  "startTime": "2024-01-01T10:00:00",
  "endTime": "2024-01-01T11:00:00",
  "meetingLink": "string",
  "recordingLink": "string",
  "status": "ONGOING"
}
```

**Response:** `200 OK` - Returns updated Session object

**Response:** `404 Not Found` - If session doesn't exist

---

### 5. Delete Session
**DELETE** `/api/sessions/{id}`

**Authorization:** TUTOR or ADMIN

**Response:** `200 OK` (no content)

**Response:** `404 Not Found` - If session doesn't exist

---

### 6. Get Sessions by Course ID
**GET** `/api/sessions/course/{courseId}`

**Response:** `200 OK` - Returns array of Session objects

---

### 7. Get Sessions by Course ID (Paginated)
**GET** `/api/sessions/course/{courseId}/page?page=0&size=10`

**Response:** `200 OK` - Returns paginated Session objects

---

### 8. Get Sessions by Status
**GET** `/api/sessions/status/{status}`

**Status values:** `SCHEDULED`, `ONGOING`, `COMPLETED`, `CANCELLED`

**Response:** `200 OK` - Returns array of Session objects

---

## Tutor Profile Endpoints (`/api/tutor-profiles`)

### 1. Get All Tutor Profiles (Paginated)
**GET** `/api/tutor-profiles?page=0&size=10`

**Response:** `200 OK` - Returns paginated TutorProfile objects

---

### 2. Get Tutor Profile by ID
**GET** `/api/tutor-profiles/{id}`

**Response:** `200 OK` - Returns TutorProfile object

**Response:** `404 Not Found` - If profile doesn't exist

---

### 3. Get Tutor Profile by User ID
**GET** `/api/tutor-profiles/user/{userId}`

**Response:** `200 OK` - Returns TutorProfile object

**Response:** `404 Not Found` - If profile doesn't exist

---

### 4. Create Tutor Profile
**POST** `/api/tutor-profiles`

**Authorization:** TUTOR or ADMIN

**Request Body:**
```json
{
  "user": { "id": 1 },
  "bio": "string",
  "specialization": "string",
  "hourlyRate": 50.00,
  "yearsOfExperience": 5,
  "education": "string"
}
```

**Response:** `200 OK` - Returns created TutorProfile object

---

### 5. Update Tutor Profile
**PUT** `/api/tutor-profiles/{id}`

**Authorization:** TUTOR or ADMIN

**Request Body:**
```json
{
  "bio": "string",
  "specialization": "string",
  "hourlyRate": 50.00,
  "yearsOfExperience": 5,
  "education": "string"
}
```

**Response:** `200 OK` - Returns updated TutorProfile object

**Response:** `404 Not Found` - If profile doesn't exist

---

### 6. Delete Tutor Profile
**DELETE** `/api/tutor-profiles/{id}`

**Authorization:** TUTOR or ADMIN

**Response:** `200 OK` (no content)

**Response:** `404 Not Found` - If profile doesn't exist

---

### 7. Get Tutor Profiles by Specialization
**GET** `/api/tutor-profiles/specialization/{specialization}`

**Response:** `200 OK` - Returns array of TutorProfile objects

---

## Location Endpoints (`/api/locations`)

### 1. Get All Locations (Paginated)
**GET** `/api/locations?page=0&size=10`

**Response:** `200 OK` - Returns paginated Location objects

---

### 2. Get All Locations (Sorted)
**GET** `/api/locations/all?sortBy=id`

**Query Parameters:**
- `sortBy` (optional): Field to sort by (default: "id")

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "provinceCode": "string",
    "provinceName": "string",
    "districtCode": "string",
    "districtName": "string",
    "sectorCode": "string",
    "sectorName": "string",
    "cellCode": "string",
    "cellName": "string",
    "villageCode": "string",
    "villageName": "string"
  }
]
```

---

### 3. Get Location by ID
**GET** `/api/locations/{id}`

**Response:** `200 OK` - Returns Location object

**Response:** `404 Not Found` - If location doesn't exist

---

### 4. Create Location
**POST** `/api/locations`

**Request Body:**
```json
{
  "provinceCode": "string (required)",
  "provinceName": "string (required)",
  "districtCode": "string (required)",
  "districtName": "string (required)",
  "sectorCode": "string (required)",
  "sectorName": "string (required)",
  "cellCode": "string (required)",
  "cellName": "string (required)",
  "villageCode": "string (required)",
  "villageName": "string (required)"
}
```

**Response:** `200 OK` - Returns created Location object

---

### 5. Update Location
**PUT** `/api/locations/{id}`

**Request Body:**
```json
{
  "provinceCode": "string",
  "provinceName": "string",
  "districtCode": "string",
  "districtName": "string",
  "sectorCode": "string",
  "sectorName": "string",
  "cellCode": "string",
  "cellName": "string",
  "villageCode": "string",
  "villageName": "string"
}
```

**Response:** `200 OK` - Returns updated Location object

**Response:** `404 Not Found` - If location doesn't exist

---

### 6. Delete Location
**DELETE** `/api/locations/{id}`

**Response:** `200 OK` (no content)

**Response:** `404 Not Found` - If location doesn't exist

---

### 7. Get Locations by Province Code
**GET** `/api/locations/province/{provinceCode}`

**Response:** `200 OK` - Returns array of Location objects

---

### 8. Get Locations by Province Name
**GET** `/api/locations/province/name/{provinceName}`

**Response:** `200 OK` - Returns array of Location objects

---

## Role Endpoints (`/api/roles`)

### 1. Get All Roles
**GET** `/api/roles`

**Authorization:** ADMIN only

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "name": "ADMIN"
  },
  {
    "id": 2,
    "name": "TUTOR"
  },
  {
    "id": 3,
    "name": "STUDENT"
  }
]
```

**Role Types:** `ADMIN`, `TUTOR`, `STUDENT`

---

### 2. Get Role by ID
**GET** `/api/roles/{id}`

**Authorization:** ADMIN only

**Response:** `200 OK` - Returns Role object

**Response:** `404 Not Found` - If role doesn't exist

---

### 3. Create Role
**POST** `/api/roles`

**Authorization:** ADMIN only

**Request Body:**
```json
{
  "name": "ADMIN"
}
```

**Response:** `200 OK` - Returns created Role object

---

### 4. Update Role
**PUT** `/api/roles/{id}`

**Authorization:** ADMIN only

**Request Body:**
```json
{
  "name": "TUTOR"
}
```

**Response:** `200 OK` - Returns updated Role object

**Response:** `404 Not Found` - If role doesn't exist

---

### 5. Delete Role
**DELETE** `/api/roles/{id}`

**Authorization:** ADMIN only

**Response:** `200 OK` (no content)

**Response:** `404 Not Found` - If role doesn't exist

---

## Data Models

### Enrollment Status Enum
- `ACTIVE` - Student is actively enrolled
- `COMPLETED` - Course completed
- `CANCELLED` - Enrollment cancelled

### Session Status Enum
- `SCHEDULED` - Session is scheduled for future
- `ONGOING` - Session is currently happening
- `COMPLETED` - Session completed
- `CANCELLED` - Session cancelled

### Role Type Enum
- `ADMIN` - Administrator role
- `TUTOR` - Tutor role
- `STUDENT` - Student role

---

## Error Responses

### 400 Bad Request
Returned when request validation fails or business logic error occurs.

### 401 Unauthorized
Returned when authentication token is missing or invalid.

### 403 Forbidden
Returned when user doesn't have required role/permission.

### 404 Not Found
Returned when requested resource doesn't exist.

### 500 Internal Server Error
Returned when server encounters an error.

---

## Pagination

For paginated endpoints, use query parameters:
- `page` - Page number (0-indexed, default: 0)
- `size` - Number of items per page (default: 10)
- `sort` - Field to sort by (e.g., `sort=id`, `sort=title,desc`)

Example:
```
GET /api/courses?page=0&size=20&sort=title,asc
```

---

## Notes for Frontend Development

1. **Authentication Flow:**
   - Register/Login to get JWT token
   - Store token in localStorage or secure storage
   - Include token in Authorization header for protected endpoints

2. **Two-Factor Authentication:**
   - If `requiresTwoFactor` is true in login response, prompt user for 2FA code
   - Send 2FA code in subsequent login request

3. **Role-Based Access:**
   - Check user roles to determine which endpoints are accessible
   - Hide UI elements based on user role

4. **Pagination:**
   - Implement pagination controls for list endpoints
   - Use page, size, and sort parameters

5. **Error Handling:**
   - Handle 401 errors by redirecting to login
   - Display user-friendly error messages for 400/404/500 errors

6. **Date Formats:**
   - All dates are in ISO 8601 format: `YYYY-MM-DDTHH:mm:ss`
   - Example: `2024-01-01T10:00:00`

