# Communities Module – Design Document

## 1. User Stories

1. **As a visitor**, I want to view available communities so that I can discover groups that match my interests.
2. **As a user**, I want to create a community so that I can bring people with shared interests together.
3. **As a user**, I want to search communities by name so that I can quickly find a specific community.
4. **As a community member**, I want to view community details so that I can understand its purpose and activities.
5. **As a community leader**, I want to manage community information so that the information remains accurate.
6. **As a platform administrator**, I want to oversee communities so that the platform remains organized and safe.
7. **As a member**, I want to join relevant communities so that I can learn, collaborate and access opportunities.

## 2. Roles

The platform has two levels of roles:

### A. Platform-level roles

- **Platform Administrator:** Oversees the entire platform, manages users and communities, and ensures platform standards are followed.
- **Registered User:** Creates an account, discovers communities and participates in available activities.

### B. Community-level roles

- **Community Leader:** Creates and manages a community, updates its information and coordinates members and activities.
- **Community Member:** Joins communities, participates in discussions and activities, and collaborates with other members.

## 3. Entities

The system uses five main entities.

### 3.1 User

Represents a person registered on the platform.

Fields:
- id: Unique user identifier
- fullName: User's full name
- email: User's email address
- password: Hashed account password
- role: Platform-level role
- createdAt: Account creation date

### 3.2 Community

Represents a group of people with shared interests or goals.

Fields:
- id: Unique community identifier
- name: Community name
- description: Community purpose and details
- type: Community category or type
- createdAt: Community creation date

### 3.3 Membership

Connects users to the communities they join.

Fields:
- id: Unique membership identifier
- userId: ID of the user
- communityId: ID of the community
- role: Community-level role
- joinedAt: Date the user joined

### 3.4 Post

Represents content shared within a community.

Fields:
- id: Unique post identifier
- communityId: ID of the community
- userId: ID of the author
- content: Post text or message
- createdAt: Date the post was created

### 3.5 Event

Represents an activity or event organized by a community.

Fields:
- id: Unique event identifier
- communityId: ID of the community
- title: Event title
- description: Event details
- eventDate: Scheduled event date
- location: Event venue or online location
- createdAt: Date the event was created

## 4. API Design

The Communities Module exposes the following REST API endpoints.

| HTTP Method | Endpoint | Description |
|---|---|---|
| GET | /api/communities | Retrieve all communities |
| GET | /api/communities?search=health | Search communities by name |
| GET | /api/communities/:id | Retrieve one community by ID |
| POST | /api/communities | Create a new community |

### POST Request Example

```json
{
  "name": "Kakuma Tech Community",
  "description": "A community supporting technology skills, digital learning and employment opportunities.",
  "type": "Technology"
}
```

### POST Response Example

```json
{
  "id": "generated-unique-id",
  "name": "Kakuma Tech Community",
  "description": "A community supporting technology skills, digital learning and employment opportunities.",
  "type": "Technology",
  "createdAt": "2026-12-03T10:59:24.014Z"
}
```

### Error Handling

- **400 Bad Request:** Invalid request data.
- **404 Not Found:** Requested community does not exist.
- **500 Internal Server Error:** Unexpected server error.

## 5. Storage Strategy

The current Communities Module stores community records in an in-memory JavaScript array inside `CommunitiesService`.

This is temporary storage for the first implementation. Data is lost when the server restarts.

In the next development phase, MongoDB will replace the in-memory array. The controller will continue using the service methods, allowing the storage implementation to change without changing the API routes.

