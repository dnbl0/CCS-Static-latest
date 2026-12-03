import { Controller } from "@hotwired/stimulus"

// Shows the submitted search term as a removable tag inside the search bar, so the box is free for the next term.
// Attach to an element containing the search form (or to the form itself). The term is the box's value when the
// page loads (the search being shown), or `data-search-term-term-value` when the box is empty.
// - Removing the tag (click, or Backspace in an empty box) starts a new search term; filters are not touched.
// - Submitting while the tag is present searches for the tag's term followed by the new one.
// Without JavaScript the box keeps the term and the form submits it as usual.
export default class extends Controller {
  static values = { term: String }

  connect() {
    this.input = this.element.querySelector('input[name="q"]')
    this.form = this.input?.form
    if (!this.input || !this.form || this.chip) return

    this.originalPlaceholder = this.input.placeholder
    this.term = (this.input.value || this.termValue).trim()
    this.onSubmit = () => this.join()
    this.onKey = (event) => {
      if (event.key === "Backspace" && this.term && !this.input.value) this.remove()
    }
    this.form.addEventListener("submit", this.onSubmit)
    this.input.addEventListener("keydown", this.onKey)
    if (this.term) this.show()
  }

  disconnect() {
    this.form?.removeEventListener("submit", this.onSubmit)
    this.input?.removeEventListener("keydown", this.onKey)
    this.chip?.remove()
    this.chip = null
    if (this.input) this.input.placeholder = this.originalPlaceholder
    if (this.input && this.term && !this.input.value) this.input.value = this.term
  }

  show() {
    this.chip = document.createElement("button")
    this.chip.type = "button"
    this.chip.className = "search-term-chip"
    this.chip.setAttribute("aria-label", `Remove search term ${this.term}`)
    this.chip.innerHTML = '<span class="search-term-chip__text"></span><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"></line><line x1="18" y1="6" x2="6" y2="18"></line></svg>'
    this.chip.firstChild.textContent = this.term
    this.chip.addEventListener("click", () => this.remove())
    const anchor = this.input.closest(".search-autocomplete-wrapper") || this.input
    anchor.before(this.chip)
    this.input.value = ""
    this.input.placeholder = "Add to this search"
  }

  remove() {
    this.chip.remove()
    this.chip = null
    this.term = ""
    this.input.placeholder = this.originalPlaceholder
    this.input.focus()
  }

  // the query sent is the tagged term plus whatever was typed
  join() {
    if (this.term) this.input.value = [this.term, this.input.value.trim()].filter(Boolean).join(" ")
  }
}
