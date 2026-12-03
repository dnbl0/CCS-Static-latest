require "test_helper"
require "view_component/test_helpers"
require "capybara/minitest"

class SearchOverlayRetentionTest < ActiveSupport::TestCase
  include ViewComponent::TestHelpers
  include Capybara::Minitest::Assertions

  def page
    Capybara::Node::Simple.new(rendered_content)
  end

  def render_overlay(url)
    with_controller_class(CatalogController) do
      with_request_url(url) { render_inline(NexusCcs::SearchOverlayComponent.new) }
    end
  end

  test "the overlay form carries the current term for the search-term tag and keeps the filters, not the term, as fields" do
    render_overlay("/catalog?q=skull&f%5Bcollection_ssim%5D%5B%5D=Grainger+Museum+Collection&page=3")

    assert_selector "form.search-overlay__form[data-controller='search-term'][data-search-term-term-value='skull']"
    assert_selector "form.search-overlay__form input[type=hidden][name='f[collection_ssim][]'][value='Grainger Museum Collection']", visible: :all
    assert_no_selector "form.search-overlay__form input[type=hidden][name='q']", visible: :all
    assert_no_selector "form.search-overlay__form input[type=hidden][name='page']", visible: :all
  end
end
