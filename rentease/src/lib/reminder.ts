export type ReminderPayload = {
  renterName: string;
  renterEmail: string;
  month: string; // YYYY-MM
  amountDue: number;
  dueDate?: string;
};

export async function sendReminderEmailMock(payload: ReminderPayload): Promise<void> {
  // Simulate async email sending
  await new Promise((res) => setTimeout(res, 600));
  // eslint-disable-next-line no-console
  console.log("[Mock Email] Rent reminder sent:", payload);
}
