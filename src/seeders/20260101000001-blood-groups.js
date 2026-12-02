// `00000000-0000-0000-0000-00000000000${i}` the human-readable UUIDs for the 8 blood groups. 
// Instead of crypto.randomUUID() giving you 7f3a9b2e-4c1d-4e8f-9b6a-1f2e3d4c5b6a
export default {
    async up(queryInterface){
        const now = new Date();
        const codes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
        const uuidFor = (i) => `00000000-0000-0000-0000-00000000000${i}`;

        await queryInterface.bulkInsert(
        'blood_groups',
        codes.map((code, i) => ({
            id: uuidFor(i + 1),
            code,
            createdAt: now,
            updatedAt: now,
        })),
        { ignoreDuplicates: true }
        );
    },
    async down(queryInterface) {
        await queryInterface.bulkDelete('blood_groups', null, {});
    },
}