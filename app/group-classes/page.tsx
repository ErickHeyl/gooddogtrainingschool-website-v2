export default function GroupClasses() {
  return (
    <div className="divide-y divide-gray-200 dark:divide-gray-700">
      <div className="space-y-2 pb-8 pt-6 md:space-y-5">
        <h1 className="text-3xl font-extrabold leading-9 tracking-tight text-primary-700 dark:text-primary-400 sm:text-4xl sm:leading-10 md:text-5xl md:leading-14">
          Group Classes
        </h1>
        <p className="text-lg leading-7 text-gray-600 dark:text-gray-400">
          Learn alongside other dog owners in a fun, supportive environment
        </p>
      </div>
      
      <div className="py-8">
        <div className="prose max-w-none dark:prose-invert">
          <p className="text-lg text-gray-700 dark:text-gray-300 mb-6">
            Our group classes provide an excellent opportunity for you and your dog to learn basic obedience 
            and socialization skills in a structured, supportive environment. Training alongside other dogs 
            helps your pet learn to focus and behave properly even with distractions.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border-l-4 border-primary-600">
              <h2 className="text-2xl font-bold mb-4 text-primary-700 dark:text-primary-400">
                What You'll Learn
              </h2>
              <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                <li>✓ Basic obedience commands (sit, stay, come, down)</li>
                <li>✓ Proper leash walking</li>
                <li>✓ Socialization with other dogs</li>
                <li>✓ Focus and attention skills</li>
                <li>✓ Managing common behavior problems</li>
                <li>✓ Building a stronger bond with your dog</li>
              </ul>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border-l-4 border-accent-600">
              <h2 className="text-2xl font-bold mb-4 text-primary-700 dark:text-primary-400">
                Class Benefits
              </h2>
              <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                <li>✓ Positive reinforcement training methods</li>
                <li>✓ Small class sizes for individual attention</li>
                <li>✓ Experienced, certified trainers</li>
                <li>✓ Real-world distraction training</li>
                <li>✓ Community of fellow dog owners</li>
                <li>✓ Affordable group rates</li>
              </ul>
            </div>
          </div>

          <div className="bg-blue-50 dark:bg-gray-800 p-6 rounded-lg mb-6">
            <h2 className="text-2xl font-bold mb-4 text-primary-700 dark:text-primary-400">
              Class Schedule & Registration
            </h2>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              Our group classes are offered throughout the week at various times to accommodate different 
              schedules. Classes typically run for 6-8 weeks, with one session per week.
            </p>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              <strong>To register or learn more about upcoming class schedules:</strong>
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

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4 text-primary-700 dark:text-primary-400">
              Requirements
            </h2>
            <ul className="space-y-2 text-gray-700 dark:text-gray-300">
              <li>• Dogs must be at least 4 months old</li>
              <li>• Current vaccinations required (proof required)</li>
              <li>• Friendly with other dogs (no aggressive behavior)</li>
              <li>• Bring treats and a standard leash to each class</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
