import { FreelancerContract } from "./FreelancerContract";
import { JobContract } from "./JobContract";
import { OfferLetter } from "./OfferLetter";
import { RentalContract } from "./RentalContract";

export default function Product() {
  return (
    <div className="min-h-[calc(100vh-8rem)] flex flex-col items-center justify-center py-8 px-4">
      <h1 className="text-3xl md:text-7xl bg-clip-text text-transparent bg-gradient-to-b from-neutral-200 to-neutral-600 font-sans font-bold mb-8 text-center">
        Our Featured Products
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 py-10 w-full max-w-7xl justify-items-center">
        <OfferLetter />
        <JobContract />
        <RentalContract />
        <FreelancerContract />
      </div>
    </div>
  );
}
