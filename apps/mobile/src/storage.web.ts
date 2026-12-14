// The browser keeps the session cookie itself, so the Expo auth client stores nothing on web.
export const getItem = (): null => null;
export const setItem = (): void => {};
export const getItemAsync = async (): Promise<null> => null;
export const setItemAsync = async (): Promise<void> => {};
export const deleteItemAsync = async (): Promise<void> => {};
