import ReviewCard from "../molecules/ReviewCard";

function FeaturedReviewSection({ resena }) {
  return (
    <section className="featured-review-section">
      <h2 className="featured-review-section__title">Featured review</h2>

      {!resena ? (
        <p className="featured-review-section__empty">No featured review yet</p>
      ) : (
        <ReviewCard {...resena.props} />
      )}
    </section>
  );
}

export default FeaturedReviewSection;