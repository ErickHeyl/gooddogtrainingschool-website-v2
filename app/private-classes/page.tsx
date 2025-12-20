export default function PrivateClasses() {
  return (
    <div className="divide-y divide-gray-200 dark:divide-gray-700">
      <div className="space-y-2 pb-8 pt-6 md:space-y-5">
        <h1 className="text-3xl font-extrabold leading-9 tracking-tight text-primary-700 dark:text-primary-400 sm:text-4xl sm:leading-10 md:text-5xl md:leading-14">
          Private Classes
        </h1>
        <p className="text-lg leading-7 text-gray-600 dark:text-gray-400">
          Personalized one-on-one training tailored to your dog's specific needs
        </p>
      </div>
      
      <div className="py-8">
        <div className="prose max-w-none dark:prose-invert">
          <p className="text-lg text-gray-700 dark:text-gray-300 mb-6">
            Our private training sessions offer individualized attention and customized training plans 
            designed specifically for your dog's unique personality, behavior challenges, and your family's 
            goals. Work directly with our experienced trainers to address specific issues and accelerate 
            your dog's learning.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border-l-4 border-primary-600">
              <h2 className="text-2xl font-bold mb-4 text-primary-700 dark:text-primary-400">
                Perfect For
              </h2>
              <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                <li>✓ Dogs with specific behavior problems</li>
                <li>✓ Reactive or fearful dogs</li>
                <li>✓ Puppies needing early socialization</li>
                <li>✓ Busy schedules requiring flexibility</li>
                <li>✓ Advanced training goals</li>
                <li>✓ Multi-dog households</li>
                <li>✓ Dogs who need individual attention</li>
              </ul>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border-l-4 border-accent-600">
              <h2 className="text-2xl font-bold mb-4 text-primary-700 dark:text-primary-400">
                What We Address
              </h2>
              <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                <li>✓ Separation anxiety</li>
                <li>✓ Excessive barking</li>
                <li>✓ Jumping on people</li>
                <li>✓ Leash pulling and lunging</li>
                <li>✓ Resource guarding</li>
                <li>✓ Fear and aggression issues</li>
                <li>✓ House training</li>
                <li>✓ Basic and advanced obedience</li>
              </ul>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-gray-800 dark:to-gray-700 p-6 rounded-lg mb-6">
            <h2 className="text-2xl font-bold mb-4 text-primary-700 dark:text-primary-400">
              Training Approach
            </h2>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              We use positive reinforcement methods that focus on rewarding good behavior rather than 
              punishing bad behavior. Our trainers work with both you and your dog to ensure that training 
              is effective and sustainable long-term.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div className="bg-white dark:bg-gray-800 p-4 rounded-md">
                <h3 className="font-bold text-primary-600 mb-2">Assessment</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  We evaluate your dog's behavior and discuss your specific goals
                </p>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-md">
                <h3 className="font-bold text-primary-600 mb-2">Custom Plan</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Develop a personalized training program for your dog
                </p>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-md">
                <h3 className="font-bold text-primary-600 mb-2">Ongoing Support</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Continued guidance and adjustments as needed
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-6">
            <h2 className="text-2xl font-bold mb-4 text-primary-700 dark:text-primary-400">
              Session Options
            </h2>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              Private sessions can be held at your home, at a park, or at another location that suits 
              your training needs. This allows us to work on real-world scenarios in the environments 
              where your dog will actually be expected to behave.
            </p>
            <ul className="space-y-2 text-gray-700 dark:text-gray-300">
              <li>• In-home training sessions</li>
              <li>• Outdoor training at parks and public spaces</li>
              <li>• Flexible scheduling to fit your calendar</li>
              <li>• Single sessions or package deals available</li>
            </ul>
          </div>

          <div className="bg-blue-50 dark:bg-gray-800 p-6 rounded-lg">
            <h2 className="text-2xl font-bold mb-4 text-primary-700 dark:text-primary-400">
              Schedule Your Private Session
            </h2>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              Contact us today to discuss your dog's specific needs and schedule a private training session.
            </p>
            <div className="space-y-2">
              <p className="text-gray-700 dark:text-gray-300">
                <strong>Phone:</strong> <a href="tel:858-735-8318" className="text-primary-600 hover:text-primary-800 font-semibold">858.735.8318</a>
              </p>
              <p className="text-gray-700 dark:text-gray-300">
                <strong>Email:</strong> <a href="mailto:GoodDogTrainingSchool@gmail.com" className="text-primary-600 hover:text-primary-800 font-semibold">GoodDogTrainingSchool@gmail.com</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
