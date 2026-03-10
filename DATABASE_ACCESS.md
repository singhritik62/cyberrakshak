# CyberRakshak Database Access Guide

## 🚀 Running Services

Your CyberRakshak platform has the following services running:

| Service | URL | Port | Status |
|---------|-----|------|--------|
| **Frontend** | http://localhost:5173 | 5173 | ✅ Running |
| **Backend API** | http://localhost:5003 | 5003 | ✅ Running |
| **MongoDB** | localhost | 27017 | ✅ Running |
| **Redis** | localhost | 6379 | (optional) |

---

## 📊 How to View Your Database

### Option 1: MongoDB Shell (Recommended for Quick Queries)

```bash
# Connect to MongoDB
mongosh mongodb://localhost:27017/cyberrakshak

# Once connected, you can run commands like:
db.users.find()                 # View all users
db.reports.find()               # View all reports
db.threats.find()               # View all threats
db.alerts.find()                # View all alerts

# Count documents
db.users.countDocuments()
db.reports.countDocuments()

# Pretty print results
db.reports.find().pretty()

# Exit
exit
```

### Option 2: MongoDB Compass (GUI - Easier to Use)

1. **Download MongoDB Compass** from: https://www.mongodb.com/products/compass
2. **Open Compass** and connect to:
   - **Connection String**: `mongodb://localhost:27017/cyberrakshak`
   - **Username**: (leave blank or use: admin)
   - **Password**: (leave blank)
3. **Browse Collections**:
   - Left sidebar shows: `cyberrakshak` database
   - Collections: `users`, `reports`, `threats`, `alerts`
4. **View/Edit Data**: Click on any collection to see documents

### Option 3: Using curl/API Testing

```bash
# Check backend health
curl http://localhost:5003/health

# Get statistics (no auth required for demo)
curl http://localhost:5003/api/stats

# Get all reports (if authenticated)
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:5003/api/reports
```

---

## 📁 Database Collections

### 1. **users**
Stores user account information
```javascript
{
  _id: ObjectId,
  username: String,
  email: String,
  password: String (hashed),
  createdAt: Date,
  lastLogin: Date,
  role: String (user/admin)
}
```

### 2. **reports**
Cybercrime reports submitted by users
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref to users),
  title: String,
  description: String,
  type: String (scam/phishing/fraud),
  phone: String,
  email: String,
  location: String,
  amount: Number,
  status: String,
  createdAt: Date
}
```

### 3. **threats**
Active cyber threats detected by AI
```javascript
{
  _id: ObjectId,
  type: String,
  severity: String (low/medium/high),
  location: String,
  count: Number,
  updatedAt: Date
}
```

### 4. **alerts**
Real-time community alerts
```javascript
{
  _id: ObjectId,
  message: String,
  severity: String,
  location: String,
  timestamp: Date,
  read: Boolean
}
```

---

## 🔧 Useful MongoDB Commands

```bash
# Connect
mongosh mongodb://localhost:27017/cyberrakshak

# Switch database
use cyberrakshak

# List all collections
show collections

# View stats
db.stats()

# Clear a collection (⚠️ Warning: Deletes all data!)
db.users.deleteMany({})

# Update a document
db.users.updateOne({_id: ObjectId("...")}, {$set: {lastLogin: new Date()}})

# Delete a specific document
db.users.deleteOne({_id: ObjectId("...")})

# Aggregate pipeline example - count reports by type
db.reports.aggregate([
  {$group: {_id: "$type", count: {$sum: 1}}}
])

# Create an index for faster queries
db.reports.createIndex({userId: 1})
```

---

## 🎯 Quick Start: View Data Right Now

1. **Open MongoDB Shell**:
   ```bash
   mongosh mongodb://localhost:27017/cyberrakshak
   ```

2. **See what collections you have**:
   ```bash
   show collections
   ```

3. **View all data in a collection**:
   ```bash
   db.reports.find().pretty()
   ```

---

## ✅ Verify Everything is Working

```bash
# Test backend
curl http://localhost:5003/health
# Expected: {"status":"OK","timestamp":"..."}

# Test database connection from backend
curl http://localhost:5003/api/stats
# Should return statistics from database

# Check if frontend loads
open http://localhost:5173
# Should load the CyberRakshak dashboard
```

---

## 🐛 Troubleshooting

### "Connection refused" Error?
```bash
# Check if MongoDB is running
brew services list | grep mongo

# Start MongoDB if not running
brew services start mongodb-community@7.0

# Verify MongoDB is listening
lsof -i :27017
```

### "Database not found" Error?
The database is created automatically when the backend connects. Submit a test report through the frontend to create collections.

### Can't connect from Compass?
Make sure you're using: `mongodb://localhost:27017` (not mongodb:// with special characters)

---

## 📈 Next Steps

1. **Access Frontend**: http://localhost:5173
2. **Submit Test Reports** through the UI
3. **View Reports in Database** using Compass or mongosh
4. **Check Backend API** at http://localhost:5003/api/stats

Enjoy! 🛡️
