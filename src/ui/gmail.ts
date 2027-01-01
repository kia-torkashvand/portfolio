import { email } from '../content/profile'

// Browser compose only. Visitors review the draft and send it from their own account.
export const gmail = 'https://mail.google.com/mail/'
const fields = { view: 'cm', fs: '1', to: email }
export const composeUrl = gmail + '?' + new URLSearchParams(fields).toString()

export function configureDraft(
  form: HTMLFormElement,
  sender: HTMLInputElement,
  message: HTMLTextAreaElement,
) {
  // Use native GET form submission so new-tab navigation retains the user gesture.
  form.addEventListener('formdata', ({ formData }) => {
    for (const [field, value] of Object.entries(fields)) formData.set(field, value)
    const author = sender.value.trim()
    formData.set('su', 'Portfolio — ' + author)
    formData.set('body', message.value + '\n\n' + author)
  })
}
