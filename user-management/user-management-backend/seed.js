// seed-with-images.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const https = require('https');
const fs = require('fs');
const path = require('path');

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => {
    console.error('❌ MongoDB Error:', err);
    process.exit(1);
  });

// Tạo thư mục uploads nếu chưa có
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Download ảnh avatar từ UI Avatars
const downloadAvatar = (username) => {
  return new Promise((resolve, reject) => {
    const filename = `${Date.now()}-${username}.png`;
    const filepath = path.join(uploadsDir, filename);
    const fileStream = fs.createWriteStream(filepath);
    
    // API tạo avatar từ chữ cái đầu
    const url = `https://ui-avatars.com/api/?name=${username}&size=200&background=007AFF&color=fff`;
    
    https.get(url, (response) => {
      response.pipe(fileStream);
      fileStream.on('finish', () => {
        fileStream.close();
        resolve(`/uploads/${filename}`);
      });
    }).on('error', (err) => {
      fs.unlink(filepath, () => {});
      reject(err);
    });
  });
};

// Dữ liệu mẫu
const fakeUsers = [
  { username: 'admin', email: 'admin@example.com', password: '123456' },
  { username: 'john_doe', email: 'john@example.com', password: '123456' },
  { username: 'jane_smith', email: 'jane@example.com', password: '123456' },
  { username: 'bob_johnson', email: 'bob@example.com', password: '123456' },
  { username: 'alice_wilson', email: 'alice@example.com', password: '123456' },
  { username: 'charlie_brown', email: 'charlie@example.com', password: '123456' },
  { username: 'david_lee', email: 'david@example.com', password: '123456' },
  { username: 'emma_davis', email: 'emma@example.com', password: '123456' },
  { username: 'frank_miller', email: 'frank@example.com', password: '123456' },
  { username: 'grace_taylor', email: 'grace@example.com', password: '123456' }
];

const seedDatabase = async () => {
  try {
    console.log('🔄 Đang xóa dữ liệu cũ...');
    await User.deleteMany({});
    
    console.log('🔄 Đang tạo users với avatar...');
    
    for (const userData of fakeUsers) {
      try {
        console.log(`  ⏳ Tạo user: ${userData.username}...`);
        const imagePath = await downloadAvatar(userData.username);
        await User.create({ ...userData, image: imagePath });
        console.log(`  ✅ ${userData.username} - Done!`);
      } catch (error) {
        console.log(`  ⚠️  ${userData.username} - Tạo không có ảnh`);
        await User.create(userData);
      }
    }
    
    console.log('\n✅ Seed completed! Có thể đăng nhập với:');
    console.log('   Username: admin (hoặc bất kỳ username nào)');
    console.log('   Password: 123456');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();