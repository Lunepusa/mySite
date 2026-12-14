import { Copylink } from "./Copylink.jsx";

export const handlerightclick = (id, location, event) => {
  if (id) {
    event.stopPropagation();
    Copylink(id, location);
  }
  // Note: this line runs even if id is falsy (fallback behavior)
  Copylink(id, location);
};

export default handlerightclick;