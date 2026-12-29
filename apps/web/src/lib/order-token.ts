/** Guest access to an order, kept for this browser tab only. */
export function saveOrderToken(number: string, token: string) {
  try {
    sessionStorage.setItem(`order:${number}`, token);
  } catch {
    // The guest can still use the tracking form.
  }
}
export function readOrderToken(number: string) {
  try {
    return sessionStorage.getItem(`order:${number}`) ?? '';
  } catch {
    return '';
  }
}
