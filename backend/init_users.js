use civicpulse

db.users.insertMany([
    {
        "name": "Sathvik",
        "email": "sathvik@gmail.com",
        "password": "$2a$10$rN8qYxH8YqYxH8YqYxH8YOqYxH8YqYxH8YqYxH8YqYxH8YqYxH8Yq",
        "role": "citizen",
        "phoneNumber": "1234567890"
    },
    {
        "name": "Admin User",
        "email": "admin@civicpulse.com",
        "password": "$2a$10$rN8qYxH8YqYxH8YqYxH8YOqYxH8YqYxH8YqYxH8YqYxH8YqYxH8Yq",
        "role": "admin",
        "phoneNumber": "9876543210"
    },
    {
        "name": "Officer John",
        "email": "officer@civicpulse.com",
        "password": "$2a$10$rN8qYxH8YqYxH8YqYxH8YOqYxH8YqYxH8YqYxH8YqYxH8YqYxH8Yq",
        "role": "officer",
        "phoneNumber": "5555555555"
    }
])

print("Users inserted successfully!")
