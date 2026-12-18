export function updateLocalStorage<T>(
  key: string,
  initialValue: T,
  update: T | ((previous: T) => T),
) {
  const write = () => {
    if (!(update instanceof Function)) {
      window.localStorage.setItem(key, JSON.stringify(update));
      return;
    }
    const raw = window.localStorage.getItem(key);
    const previous =
      raw === null ? initialValue : ((JSON.parse(raw) as T) ?? initialValue);
    const value = update(previous);

    if (!Object.is(value, previous)) {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  };

  // Serialize read-modify-write operations across tabs where Web Locks is available.
  return navigator.locks
    ? navigator.locks.request(`aw:${key}`, write)
    : Promise.resolve().then(write);
}
