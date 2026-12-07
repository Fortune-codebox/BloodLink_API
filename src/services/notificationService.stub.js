//This is a stub representation of what the real notificationService file would look like
//When that happens nothing needs to change from whoever is calling the functions on this file except the file name
//From notificationService.stub.js to notificationService.js

// payload Format:
// {
//   type: 'request_alert' | 'reminder' | 'drive' | 'system',
//   channel: 'push' | 'sms' | 'both',
//   title: string,
//   body: string,
//   data: {
//     requestId: uuid,
//     bloodGroup: string,
//     urgency: 'routine' | 'urgent' | 'critical',
//     facilityName: string,
//     deadline: string, //type date
//   }
// }
export async function notifyDonors(userIds, payload) {
  console.log(`[stub] would notify ${userIds.length} users:`, payload.title);
  return { sent: userIds.length, failed: 0 };
}
//notify multiple donors
export async function notifyDonorsByDonorIds(donorIds, payload) {
  return notifyDonors(donorIds, payload);
}

//notify a single donor
export async function notifyDonor(donorId, payload) {
  return notifyDonorsByDonorIds([donorId], payload);
}