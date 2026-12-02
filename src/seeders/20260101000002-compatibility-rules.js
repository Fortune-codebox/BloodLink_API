export default {
  async up(queryInterface) {
    const now = new Date();
    // the group id as generated from the blood-groups with fixed UUID's
    const groupId = {
      'A+':  '00000000-0000-0000-0000-000000000001',
      'A-':  '00000000-0000-0000-0000-000000000002',
      'B+':  '00000000-0000-0000-0000-000000000003',
      'B-':  '00000000-0000-0000-0000-000000000004',
      'AB+': '00000000-0000-0000-0000-000000000005',
      'AB-': '00000000-0000-0000-0000-000000000006',
      'O+':  '00000000-0000-0000-0000-000000000007',
      'O-':  '00000000-0000-0000-0000-000000000008',
    };
    //indicates each blood group and their compatibility to those who they can donate to
    const matrix = {
      'O-':  ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      'O+':  ['A+', 'B+', 'AB+', 'O+'],
      'A-':  ['A+', 'A-', 'AB+', 'AB-'],
      'A+':  ['A+', 'AB+'],
      'B-':  ['B+', 'B-', 'AB+', 'AB-'],
      'B+':  ['B+', 'AB+'],
      'AB-': ['AB+', 'AB-'],
      'AB+': ['AB+'],
    };

    const rows = [];
    //double loops - the outside loop on the matrix above and the second one on each recipients
    for (const [donor, recipients] of Object.entries(matrix)) {
      for (const recipient of recipients) {
        rows.push({
          id: crypto.randomUUID(),
          donorGroupId: groupId[donor],
          recipientGroupId: groupId[recipient],
          createdAt: now,
          updatedAt: now,
        });
      }
    }

    await queryInterface.bulkInsert(
        'compatibility_rules', 
        rows, 
        { ignoreDuplicates: true }
    );
  },
  async down(queryInterface) {
    await queryInterface.bulkDelete('compatibility_rules', null, {});
  },
};