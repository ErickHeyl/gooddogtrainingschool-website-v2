export default function Contact() {
  return (
    <div className="divide-y divide-gray-200 dark:divide-gray-700">
      <div className="space-y-2 pb-8 pt-6 md:space-y-5">
        <h1 className="text-3xl font-extrabold leading-9 tracking-tight text-primary-700 dark:text-primary-400 sm:text-4xl sm:leading-10 md:text-5xl md:leading-14">
          Contact Us
        </h1>
        <p className="text-lg leading-7 text-gray-600 dark:text-gray-400">
          Get in touch with Good Dog Training School
        </p>
      </div>
      
      <div className="py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div>
            <h2 className="text-2xl font-bold mb-6 text-primary-700 dark:text-primary-400">
              Get In Touch
            </h2>
            <p className="text-lg text-gray-700 dark:text-gray-300 mb-6">
              We'd love to hear from you! Whether you have questions about our training programs, 
              want to schedule a class, or need advice about your dog's behavior, we're here to help.
            </p>
            
            <div className="space-y-6">
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border-l-4 border-primary-600">
                <h3 className="text-xl font-bold mb-3 text-primary-700 dark:text-primary-400">
                  📞 Phone
                </h3>
                <p className="text-gray-700 dark:text-gray-300">
                  <a href="tel:858-735-8318" className="text-2xl font-semibold text-primary-600 hover:text-primary-800">
                    858.735.8318
                  </a>
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  Call us for immediate assistance
                </p>
              </div>

              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border-l-4 border-accent-600">
                <h3 className="text-xl font-bold mb-3 text-primary-700 dark:text-primary-400">
                  ✉️ Email
                </h3>
                <p className="text-gray-700 dark:text-gray-300">
                  <a href="mailto:GoodDogTrainingSchool@gmail.com" className="text-lg font-semibold text-primary-600 hover:text-primary-800 break-all">
                    GoodDogTrainingSchool@gmail.com
                  </a>
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  We typically respond within 24 hours
                </p>
              </div>

              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border-l-4 border-primary-600">
                <h3 className="text-xl font-bold mb-3 text-primary-700 dark:text-primary-400">
                  📍 Service Area
                </h3>
                <p className="text-gray-700 dark:text-gray-300">
                  <strong>San Diego County</strong>
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  Including North County, Central San Diego, East County, and South Bay
                </p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-6 text-primary-700 dark:text-primary-400">
              Frequently Asked Questions
            </h2>
            
            <div className="space-y-4">
              <div className="bg-blue-50 dark:bg-gray-800 p-5 rounded-lg">
                <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-2">
                  What training methods do you use?
                </h3>
                <p className="text-gray-700 dark:text-gray-300 text-sm">
                  We use positive reinforcement methods that focus on rewarding good behavior. 
                  Our approach is based on 25+ years of experience and is both effective and humane.
                </p>
              </div>

              <div className="bg-blue-50 dark:bg-gray-800 p-5 rounded-lg">
                <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-2">
                  How long are the training programs?
                </h3>
                <p className="text-gray-700 dark:text-gray-300 text-sm">
                  Group classes typically run 6-8 weeks. Private sessions can be scheduled individually 
                  or as packages based on your needs.
                </p>
              </div>

              <div className="bg-blue-50 dark:bg-gray-800 p-5 rounded-lg">
                <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-2">
                  Do you offer rattlesnake avoidance training year-round?
                </h3>
                <p className="text-gray-700 dark:text-gray-300 text-sm">
                  Yes, though we recommend scheduling before hiking season (spring/early summer). 
                  Annual refresher courses are also recommended.
                </p>
              </div>

              <div className="bg-blue-50 dark:bg-gray-800 p-5 rounded-lg">
                <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-2">
                  What age should my dog be to start training?
                </h3>
                <p className="text-gray-700 dark:text-gray-300 text-sm">
                  Puppies can start as young as 3-4 months. We also work with adult dogs of all ages. 
                  It's never too late to start training!
                </p>
              </div>

              <div className="bg-blue-50 dark:bg-gray-800 p-5 rounded-lg">
                <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-2">
                  Can you help with aggressive dogs?
                </h3>
                <p className="text-gray-700 dark:text-gray-300 text-sm">
                  We recommend private sessions for dogs with aggression issues. Contact us to discuss 
                  your specific situation and we'll create a customized training plan.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-primary-600 to-accent-600 text-white p-8 rounded-lg text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl mb-6">
            Contact us today to schedule your dog's training and start the journey to a better-behaved, 
            happier family member!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <a
              href="tel:858-735-8318"
              className="inline-block rounded-lg bg-white text-primary-700 px-8 py-3 text-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Call: 858.735.8318
            </a>
            <a
              href="mailto:GoodDogTrainingSchool@gmail.com"
              className="inline-block rounded-lg border-2 border-white text-white px-8 py-3 text-lg font-semibold hover:bg-white hover:text-primary-700 transition-colors"
            >
              Send Email
            </a>
          </div>
        </div>

        <div className="mt-8 text-center text-gray-600 dark:text-gray-400">
          <p className="italic">
            "Changing the Dog World, One Owner at a Time"
          </p>
        </div>
      </div>
    </div>
  );
}
