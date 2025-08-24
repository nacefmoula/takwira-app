# Football Matchup API - cURL Test Commands

## 1. Health Check (No Auth Required)
curl -X GET "http://localhost:8081/api/matches/available" \
  -H "Content-Type: application/json"

## 2. User Registration
curl -X POST "http://localhost:8081/api/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com", 
    "password": "password123",
    "firstName": "Test",
    "lastName": "User",
    "phoneNumber": "1234567890"
  }'

## 3. User Login (Save the token from response)
curl -X POST "http://localhost:8081/api/auth/signin" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "password123"
  }'

## 4. Get Public Groups (No Auth Required)
curl -X GET "http://localhost:8081/api/groups/public" \
  -H "Content-Type: application/json"

## 5. Create a Group (Replace YOUR_JWT_TOKEN with actual token)
curl -X POST "http://localhost:8081/api/groups/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "Weekend Warriors",
    "description": "Football group for weekend matches",
    "location": "Central Park"
  }'

## 6. Create a Match (Replace YOUR_JWT_TOKEN with actual token)
curl -X POST "http://localhost:8081/api/matches/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Weekend Football Match",
    "description": "Friendly match in the park",
    "location": "Central Park Football Field",
    "matchDate": "2025-08-15T10:00:00",
    "maxParticipants": 10
  }'

## 7. Get My Matches (Replace YOUR_JWT_TOKEN with actual token)
curl -X GET "http://localhost:8081/api/matches/my-matches" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

## 8. Join a Match (Replace MATCH_ID and YOUR_JWT_TOKEN)
curl -X POST "http://localhost:8081/api/matches/MATCH_ID/join" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

## Example: Complete flow with variables
# Set your token after login
TOKEN="your_actual_jwt_token_here"
MATCH_ID="your_match_id_here"

# Then use in subsequent requests
curl -X GET "http://localhost:8081/api/matches/my-matches" \
  -H "Authorization: Bearer $TOKEN"
