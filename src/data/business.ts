// Single source of truth for business details shown on the site and given to search engines.
// Only put facts here that the client has confirmed.

export const business = {
  name: "Good Dog Training School",
  url: "https://gooddogtrainingschool.com",
  tagline: "Changing the Dog World, One Owner at a Time",
  /** Main school line: used in the footer, calls to action and structured data. */
  phone: { display: "858.735.8318", tel: "+18587358318" },
  email: "GoodDogTrainingSchool@gmail.com",
  /**
   * Lynne's direct contact, shown on the contact page only.
   * TODO(client): confirm both this and the main line are current.
   */
  direct: {
    label: "Lynne Moore",
    phone: { display: "(858) 205-6160", tel: "+18582056160" },
    email: "lynne@gooddogtrainingschool.com",
  },
  city: "Poway",
  region: "CA",
  areaServed: "San Diego County",
  owner: "Lynne Moore",
  founder: "Bob Burkhardt",
  ownedSince: 2008,
  venmo: "Lynne-Moore-16",
  paypal: "gooddogtrainingschool@gmail.com",
} as const;

export const absoluteUrl = (path: string) => new URL(path, business.url).toString();
