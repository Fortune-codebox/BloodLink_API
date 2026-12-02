import bcrypt from 'bcryptjs';

export default {
  async up(queryInterface) {
    const now = new Date();
    const adminId = '10000000-0000-0000-0000-000000000001';
    const adminUserId = '10000000-0000-0000-0000-000000000002';
    const hash = await bcrypt.hash('Admin123!', 10);

    // Insert the users table
    await queryInterface.bulkInsert('users', [{
      id: adminUserId,
      fullname: 'BloodLink Admin',
      username: 'admin',
      email: 'admin@bloodlink.dev',
      password: hash,
      role: 'admin',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    }], { ignoreDuplicates: true });

    // Insert the admins table
    await queryInterface.bulkInsert('admins', [{
      id: adminId,
      userId: adminUserId,
      permissions: JSON.stringify({ all: true }),
      createdAt: now,
      updatedAt: now,
    }], { ignoreDuplicates: true });
  },
  async down(queryInterface) {
    await queryInterface.bulkDelete('admins', { userId: '10000000-0000-0000-0000-000000000002' }, {});
    await queryInterface.bulkDelete('users', { id: '10000000-0000-0000-0000-000000000002' }, {});
  },
};