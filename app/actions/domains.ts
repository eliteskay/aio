"use server"

export async function getTempMailDomains() {
  const domains = process.env.TEMP_MAIL_DOMAINS?.split(',') || ['eliteskay.dev']
  return domains
}
