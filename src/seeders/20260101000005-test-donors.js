import bcrypt from 'bcryptjs';

export default {
  async up(queryInterface) {
    if (process.env.NODE_ENV === 'production') {
      console.log('Skipping test donors in production');
      return;
    }

    const now = new Date();
    const groupIds = [
      '00000000-0000-0000-0000-000000000001', // A+
      '00000000-0000-0000-0000-000000000002', // A-
      '00000000-0000-0000-0000-000000000003', // B+
      '00000000-0000-0000-0000-000000000004', // B-
      '00000000-0000-0000-0000-000000000005', // AB+
      '00000000-0000-0000-0000-000000000006', // AB-
      '00000000-0000-0000-0000-000000000007', // O+
      '00000000-0000-0000-0000-000000000008', // O-
    ];

    const coords = [
      { lat: 6.5244, lng: 3.3792 }, // Lagos Island
      { lat: 6.4478, lng: 3.4723 }, // Lekki
      { lat: 6.6018, lng: 3.3515 }, // Ikeja
      { lat: 6.4698, lng: 3.5852 }, // Ajah
      { lat: 6.4281, lng: 3.4219 }, // Victoria Island
    ];

    const hash = await bcrypt.hash('Donor123!', 10);

    for (let i = 0; i < 15; i++) {
      const userId = `30000000-0000-0000-0000-0000000000${String(i).padStart(2, '0')}`;
      const donorId = `40000000-0000-0000-0000-0000000000${String(i).padStart(2, '0')}`;

      await queryInterface.bulkInsert('users', [{
        id: userId,
        fullname: `Test Donor ${i}`,
        username: `donor${i}`,
        email: `donor${i}@bloodlink.dev`,
        password: hash,
        role: 'user',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      }], { ignoreDuplicates: true });

      await queryInterface.bulkInsert('donor_profiles', [{
        id: donorId,
        userId,
        bloodGroupId: groupIds[i % groupIds.length],
        bloodGroupVerified: i % 3 === 0,
        dateOfBirth: '1995-05-15',
        sex: i % 2 === 0 ? 'male' : 'female',
        location: JSON.stringify({ area: 'Lagos', city: 'Lagos' }),
        lat: coords[i % coords.length].lat,
        lng: coords[i % coords.length].lng,
        radiusKm: 15,
        available: true,
        status: 'active',
        totalDonations: 0,
        createdAt: now,
        updatedAt: now,
      }], { ignoreDuplicates: true });
    }
  },
  async down(queryInterface) {
    if (process.env.NODE_ENV === 'production') return;
    const userIds = Array.from({ length: 15 }, (_, i) =>
      `30000000-0000-0000-0000-0000000000${String(i).padStart(2, '0')}`
    );
    await queryInterface.bulkDelete('donor_profiles', { userId: userIds }, {});
    await queryInterface.bulkDelete('users', { id: userIds }, {});
  },
};