export default function Locations() {
  return (
    <div className="divide-y divide-gray-200 dark:divide-gray-700">
      <div className="space-y-2 pb-8 pt-6 md:space-y-5">
        <h1 className="text-3xl font-extrabold leading-9 tracking-tight text-primary-700 dark:text-primary-400 sm:text-4xl sm:leading-10 md:text-5xl md:leading-14">
          Training Locations
        </h1>
        <p className="text-lg leading-7 text-gray-600 dark:text-gray-400">
          We offer training at convenient locations throughout San Diego County
        </p>
      </div>
      
      <div className="py-8">
        <div className="prose max-w-none dark:prose-invert">
          <p className="text-lg text-gray-700 dark:text-gray-300 mb-6">
            Good Dog Training School offers convenient training locations throughout San Diego County. 
            Our classes are held at various parks and facilities to provide the best training environment 
            for you and your dog.
          </p>
          
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-6">
            <h2 className="text-2xl font-bold mb-4 text-primary-700 dark:text-primary-400">
              Contact Us for Location Details
            </h2>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              Specific training locations vary based on the class type and schedule. Please contact us 
              for the most current information about where your class will be held.
            </p>
            <div className="space-y-2">
              <p className="text-gray-700 dark:text-gray-300">
                <strong>Phone:</strong> <a href="tel:858-735-8318" className="text-primary-600 hover:text-primary-800">858.735.8318</a>
              </p>
              <p className="text-gray-700 dark:text-gray-300">
                <strong>Email:</strong> <a href="mailto:GoodDogTrainingSchool@gmail.com" className="text-primary-600 hover:text-primary-800">GoodDogTrainingSchool@gmail.com</a>
              </p>
            </div>
          </div>

          <div className="bg-blue-50 dark:bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-bold mb-3 text-primary-700 dark:text-primary-400">
              Service Area
            </h3>
            <p className="text-gray-700 dark:text-gray-300">
              We proudly serve the entire San Diego County area, including North County, Central San Diego, 
              East County, and South Bay communities.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
