import ReviewCard from "../molecules/ReviewCard";

function FeaturedReviewSection({ resena }) {
  return (
    <section className="featured-review-section">

      {!resena ? (
        <p className="featured-review-section__empty">No featured review yet</p>
      ) : (
        <ReviewCard {...resena.props} />
      )}
    </section>
  );
}

export default FeaturedReviewSection;