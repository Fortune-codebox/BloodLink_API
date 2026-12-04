export default {
  async up(queryInterface) {
    if (process.env.NODE_ENV === 'production') {
      console.log('Skipping test facilities in production');
      return;
    }

    const now = new Date();
    await queryInterface.bulkInsert('facilities', [
      {
        id: '20000000-0000-0000-0000-000000000001',
        name: 'Lagos General Hospital (Test)',
        licenceNumber: 'LAG-TEST-001',
        officialContact: '+2348000000001',
        address: '1 Marina Rd, Lagos Island',
        type: 'hospital',
        lat: 6.5244, 
        lng: 3.3792,
        verificationStatus: 'verified',
        verifiedAt: now,
        location: JSON.stringify({ area: 'Lagos Island', city: 'Lagos' }),
        createdAt: now,
        updatedAt: now,
      },
      {
        id: '20000000-0000-0000-0000-000000000002',
        name: 'Lekki Blood Bank (Test)',
        licenceNumber: 'LAG-TEST-002',
        officialContact: '+2348000000002',
        address: '12 Admiralty Way, Lekki',
        type: 'blood_bank',
        lat: 6.4478, 
        lng: 3.4723,
        verificationStatus: 'verified',
        verifiedAt: now,
        location: JSON.stringify({ area: 'Lekki', city: 'Lagos' }),
        createdAt: now,
        updatedAt: now,
      },
    ], { ignoreDuplicates: true });
  },
  async down(queryInterface) {
    if (process.env.NODE_ENV === 'production') return;
    await queryInterface.bulkDelete('facilities', { licenceNumber: ['LAG-TEST-001', 'LAG-TEST-002'] }, {});
  },
};