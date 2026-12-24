// Where the visitor left the home page, so coming back from a project restores it.
export const scrollMemory = { home: 0, area: 'todos', open: false }

export const remember = (key, value) => {
  scrollMemory[key] = value
}
