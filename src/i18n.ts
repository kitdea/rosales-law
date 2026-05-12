import { getRequestConfig } from 'next-intl/server'

export default getRequestConfig(async ({ locale }): Promise<{ messages: Record<string, string>; locale: string }> => {
  const messages = (await import(`../messages/${locale}.json`)).default
  return { messages, locale: locale || 'en' }
})
