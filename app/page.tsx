import Link from "@/components/Link";
import Image from "@/components/Image";

export default function Home() {
  return (
    <>
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        <div className="space-y-4 pb-8 pt-6 md:space-y-6">
          <h1 className="text-center text-4xl font-extrabold leading-9 tracking-tight text-primary-700 dark:text-primary-400 sm:text-5xl sm:leading-10 md:text-6xl md:leading-14">
            Good Dog Training School
          </h1>
          <p className="text-center text-xl leading-7 text-gray-700 dark:text-gray-300">
            San Diego's Premier Dog Training & Rattlesnake Avoidance
          </p>
          <p className="text-center text-lg leading-7 text-gray-600 dark:text-gray-400">
            Changing the Dog World, One Owner at a Time
          </p>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border-t-4 border-primary-600">
            <h3 className="text-xl font-bold mb-3 text-primary-700 dark:text-primary-400">Group Classes</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Join our group training sessions and learn alongside other dog owners in a fun, supportive environment.
            </p>
            <Link
              href="/group-classes"
              className="text-primary-600 hover:text-primary-800 font-semibold"
            >
              Learn More →
            </Link>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border-t-4 border-primary-600">
            <h3 className="text-xl font-bold mb-3 text-primary-700 dark:text-primary-400">Private Classes</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Get personalized one-on-one training tailored to your dog's specific needs and behavior challenges.
            </p>
            <Link
              href="/private-classes"
              className="text-primary-600 hover:text-primary-800 font-semibold"
            >
              Learn More →
            </Link>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border-t-4 border-primary-600">
            <h3 className="text-xl font-bold mb-3 text-primary-700 dark:text-primary-400">Rattlesnake Avoidance</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Protect your dog with our specialized rattlesnake avoidance training using positive reinforcement methods.
            </p>
            <Link
              href="/rattlesnake-avoidance"
              className="text-primary-600 hover:text-primary-800 font-semibold"
            >
              Learn More →
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-900 py-12 mt-8">
        <div className="container max-w-4xl">
          <h2 className="text-3xl font-bold text-center mb-6 text-primary-700 dark:text-primary-400">
            Our Philosophy
          </h2>
          <p className="text-lg text-gray-700 dark:text-gray-300 mb-4">
            Good Dog Training School is a canine training organization based on the philosophy of positive training 
            methods and having fun with your dog. Founded by Bob Burkhardt, this philosophy was developed during 
            Bob's 25 years of experience. Purchased in 2008 by Lynne Moore, Good Dog Training School continues to 
            promote this philosophy.
          </p>
          <p className="text-lg text-gray-700 dark:text-gray-300 mb-4">
            Our mission is to train the family dog by educating the family. By modifying the behavior of both 
            family and dog we can reduce behaviors such as fear, separation anxiety, jumping, not accepting a 
            leash, lunging at other dogs and people, digging, excessive barking, and resource guarding of food and toys.
          </p>
          <h3 className="text-2xl font-bold mt-8 mb-4 text-primary-700 dark:text-primary-400">
            Your Results
          </h3>
          <p className="text-lg text-gray-700 dark:text-gray-300">
            After our training your dog becomes a more integrated part of your family, which now behaves more like 
            a pack. Your dog learns to be an exemplary pack member willing to follow, not be afraid, not be anxious 
            over separation, not jump up all the time, accept a leash, not lunge at other dogs or people, quit 
            digging or barking excessively, and not guard food or toys.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center pt-8 gap-4">
        <Link
          href="/contact"
          className="inline-block rounded-lg border border-transparent bg-primary-600 px-8 py-3 text-base font-medium text-white shadow hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:hover:bg-primary-500"
        >
          Contact Us
        </Link>
        <Link
          href="/group-classes"
          className="inline-block rounded-lg border border-primary-600 bg-white px-8 py-3 text-base font-medium text-primary-600 shadow hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
        >
          View Classes
        </Link>
      </div>
    </>
  );
}
