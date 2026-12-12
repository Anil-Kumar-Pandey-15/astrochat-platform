export interface City {
  name: string;
  state: string;
  lat: number;
  lng: number;
}

export const INDIAN_CITIES: City[] = [
  // Maharashtra
  { name: "Mumbai", state: "Maharashtra", lat: 19.0760, lng: 72.8777 },
  { name: "Pune", state: "Maharashtra", lat: 18.5204, lng: 73.8567 },
  { name: "Nagpur", state: "Maharashtra", lat: 21.1458, lng: 79.0882 },
  { name: "Thane", state: "Maharashtra", lat: 19.1828, lng: 72.9612 },
  { name: "Nashik", state: "Maharashtra", lat: 19.9975, lng: 73.7898 },
  { name: "Aurangabad", state: "Maharashtra", lat: 19.8762, lng: 75.3433 },
  { name: "Solapur", state: "Maharashtra", lat: 17.6599, lng: 75.9064 },
  { name: "Amravati", state: "Maharashtra", lat: 20.9320, lng: 77.7523 },
  { name: "Kolhapur", state: "Maharashtra", lat: 16.7050, lng: 74.2433 },
  { name: "Navi Mumbai", state: "Maharashtra", lat: 19.0330, lng: 73.0297 },
  // Delhi
  { name: "Delhi", state: "Delhi", lat: 28.6139, lng: 77.2090 },
  { name: "New Delhi", state: "Delhi", lat: 28.6149, lng: 77.2090 },
  // Karnataka
  { name: "Bengaluru", state: "Karnataka", lat: 12.9716, lng: 77.5946 },
  { name: "Mysore", state: "Karnataka", lat: 12.2958, lng: 76.6394 },
  { name: "Hubli", state: "Karnataka", lat: 15.3647, lng: 75.1240 },
  { name: "Mangalore", state: "Karnataka", lat: 12.9141, lng: 74.8560 },
  { name: "Belgaum", state: "Karnataka", lat: 15.8497, lng: 74.4977 },
  { name: "Gulbarga", state: "Karnataka", lat: 17.3294, lng: 76.8343 },
  // Tamil Nadu
  { name: "Chennai", state: "Tamil Nadu", lat: 13.0827, lng: 80.2707 },
  { name: "Coimbatore", state: "Tamil Nadu", lat: 11.0168, lng: 76.9558 },
  { name: "Madurai", state: "Tamil Nadu", lat: 9.9252, lng: 78.1198 },
  { name: "Tiruchirappalli", state: "Tamil Nadu", lat: 10.7905, lng: 78.7047 },
  { name: "Salem", state: "Tamil Nadu", lat: 11.6643, lng: 78.1460 },
  { name: "Tiruppur", state: "Tamil Nadu", lat: 11.1085, lng: 77.3411 },
  // West Bengal
  { name: "Kolkata", state: "West Bengal", lat: 22.5726, lng: 88.3639 },
  { name: "Howrah", state: "West Bengal", lat: 22.5958, lng: 88.2636 },
  { name: "Darjeeling", state: "West Bengal", lat: 27.0410, lng: 88.2627 },
  { name: "Siliguri", state: "West Bengal", lat: 26.7271, lng: 88.3953 },
  { name: "Asansol", state: "West Bengal", lat: 23.6889, lng: 86.9749 },
  { name: "Durgapur", state: "West Bengal", lat: 23.5204, lng: 87.3119 },
  // Andhra Pradesh
  { name: "Visakhapatnam", state: "Andhra Pradesh", lat: 17.6868, lng: 83.2185 },
  { name: "Vijayawada", state: "Andhra Pradesh", lat: 16.5062, lng: 80.6480 },
  { name: "Guntur", state: "Andhra Pradesh", lat: 16.3067, lng: 80.4365 },
  { name: "Nellore", state: "Andhra Pradesh", lat: 14.4426, lng: 79.9865 },
  { name: "Tirupati", state: "Andhra Pradesh", lat: 13.6288, lng: 79.4192 },
  // Telangana
  { name: "Hyderabad", state: "Telangana", lat: 17.3850, lng: 78.4867 },
  { name: "Warangal", state: "Telangana", lat: 18.0000, lng: 79.5800 },
  { name: "Nizamabad", state: "Telangana", lat: 18.6725, lng: 78.0941 },
  // Gujarat
  { name: "Ahmedabad", state: "Gujarat", lat: 23.0225, lng: 72.5714 },
  { name: "Surat", state: "Gujarat", lat: 21.1702, lng: 72.8311 },
  { name: "Vadodara", state: "Gujarat", lat: 22.3072, lng: 73.1812 },
  { name: "Rajkot", state: "Gujarat", lat: 22.3039, lng: 70.8022 },
  { name: "Jamnagar", state: "Gujarat", lat: 22.4707, lng: 70.0577 },
  { name: "Bhavnagar", state: "Gujarat", lat: 21.7645, lng: 72.1519 },
  { name: "Gandhinagar", state: "Gujarat", lat: 23.2156, lng: 72.6369 },
  // Rajasthan
  { name: "Jaipur", state: "Rajasthan", lat: 26.9124, lng: 75.7873 },
  { name: "Jodhpur", state: "Rajasthan", lat: 26.2389, lng: 73.0243 },
  { name: "Kota", state: "Rajasthan", lat: 25.1800, lng: 75.8300 },
  { name: "Udaipur", state: "Rajasthan", lat: 24.5854, lng: 73.7125 },
  { name: "Bikaner", state: "Rajasthan", lat: 28.0166, lng: 73.3119 },
  { name: "Ajmer", state: "Rajasthan", lat: 26.4499, lng: 74.6399 },
  // Uttar Pradesh
  { name: "Lucknow", state: "Uttar Pradesh", lat: 26.8467, lng: 80.9462 },
  { name: "Kanpur", state: "Uttar Pradesh", lat: 26.4499, lng: 80.3319 },
  { name: "Ghaziabad", state: "Uttar Pradesh", lat: 28.6692, lng: 77.4538 },
  { name: "Agra", state: "Uttar Pradesh", lat: 27.1767, lng: 78.0081 },
  { name: "Meerut", state: "Uttar Pradesh", lat: 28.9845, lng: 77.7064 },
  { name: "Varanasi", state: "Uttar Pradesh", lat: 25.3176, lng: 82.9739 },
  { name: "Prayagraj", state: "Uttar Pradesh", lat: 25.4358, lng: 81.8463 },
  { name: "Bareilly", state: "Uttar Pradesh", lat: 28.3670, lng: 79.4304 },
  { name: "Aligarh", state: "Uttar Pradesh", lat: 27.8974, lng: 78.0880 },
  { name: "Moradabad", state: "Uttar Pradesh", lat: 28.8351, lng: 78.7749 },
  { name: "Gorakhpur", state: "Uttar Pradesh", lat: 26.7606, lng: 83.3731 },
  { name: "Noida", state: "Uttar Pradesh", lat: 28.5355, lng: 77.3910 },
  { name: "Jhansi", state: "Uttar Pradesh", lat: 25.4484, lng: 78.5685 },
  { name: "Mathura", state: "Uttar Pradesh", lat: 27.4924, lng: 77.6737 },
  { name: "Vrindavan", state: "Uttar Pradesh", lat: 27.5806, lng: 77.7006 },
  { name: "Ayodhya", state: "Uttar Pradesh", lat: 26.7922, lng: 82.1998 },
  { name: "Ballia", state: "Uttar Pradesh", lat: 25.7604, lng: 84.1487 },
  { name: "Azamgarh", state: "Uttar Pradesh", lat: 26.0739, lng: 83.1859 },
  { name: "Deoria", state: "Uttar Pradesh", lat: 26.5024, lng: 83.7791 },
  { name: "Chitrakoot", state: "Uttar Pradesh", lat: 25.1998, lng: 80.8655 },
  // Bihar
  { name: "Patna", state: "Bihar", lat: 25.5941, lng: 85.1376 },
  { name: "Gaya", state: "Bihar", lat: 24.7955, lng: 84.9994 },
  { name: "Bhagalpur", state: "Bihar", lat: 25.2425, lng: 87.0145 },
  { name: "Muzaffarpur", state: "Bihar", lat: 26.1196, lng: 85.3910 },
  { name: "Darbhanga", state: "Bihar", lat: 26.1542, lng: 85.8918 },
  { name: "Purnia", state: "Bihar", lat: 25.7771, lng: 87.4753 },
  { name: "Begusarai", state: "Bihar", lat: 25.4182, lng: 86.1272 },
  { name: "Ara (Bhojpur)", state: "Bihar", lat: 25.5541, lng: 84.6634 },
  { name: "Chapra (Saran)", state: "Bihar", lat: 25.7810, lng: 84.7484 },
  { name: "Samastipur", state: "Bihar", lat: 25.8629, lng: 85.7810 },
  { name: "Katihar", state: "Bihar", lat: 25.5416, lng: 87.5719 },
  { name: "Bihar Sharif (Nalanda)", state: "Bihar", lat: 25.1982, lng: 85.5149 },
  { name: "Munger", state: "Bihar", lat: 25.3708, lng: 86.4734 },
  { name: "Saharsa", state: "Bihar", lat: 25.8835, lng: 86.6006 },
  { name: "Sasaram (Rohtas)", state: "Bihar", lat: 24.9531, lng: 84.0314 },
  { name: "Hajipur (Vaishali)", state: "Bihar", lat: 25.6858, lng: 85.2089 },
  { name: "Siwan", state: "Bihar", lat: 26.2196, lng: 84.3567 },
  { name: "Bettiah (West Champaran)", state: "Bihar", lat: 26.8028, lng: 84.5024 },
  { name: "Motihari (East Champaran)", state: "Bihar", lat: 26.6509, lng: 84.9089 },
  { name: "Sitamarhi", state: "Bihar", lat: 26.5955, lng: 85.4906 },
  { name: "Madhubani", state: "Bihar", lat: 26.3537, lng: 86.0717 },
  { name: "Buxar", state: "Bihar", lat: 25.5647, lng: 83.9777 },
  { name: "Kishanganj", state: "Bihar", lat: 26.0983, lng: 87.9450 },
  { name: "Nawada", state: "Bihar", lat: 24.8868, lng: 85.5435 },
  { name: "Jehanabad", state: "Bihar", lat: 25.2130, lng: 84.9873 },
  { name: "Aurangabad (Bihar)", state: "Bihar", lat: 24.7520, lng: 84.3742 },
  { name: "Gopalganj", state: "Bihar", lat: 26.4673, lng: 84.4414 },
  { name: "Jamui", state: "Bihar", lat: 24.9277, lng: 86.2248 },
  { name: "Banka", state: "Bihar", lat: 24.8874, lng: 86.9219 },
  { name: "Supaul", state: "Bihar", lat: 26.1243, lng: 86.6050 },
  { name: "Araria", state: "Bihar", lat: 26.1476, lng: 87.4567 },
  { name: "Madhepura", state: "Bihar", lat: 25.9225, lng: 86.7946 },
  { name: "Khagaria", state: "Bihar", lat: 25.5015, lng: 86.4700 },
  { name: "Lakhisarai", state: "Bihar", lat: 25.1714, lng: 86.0947 },
  { name: "Raxaul", state: "Bihar", lat: 26.9774, lng: 84.8513 },
  // Madhya Pradesh
  { name: "Indore", state: "Madhya Pradesh", lat: 22.7196, lng: 75.8577 },
  { name: "Bhopal", state: "Madhya Pradesh", lat: 23.2599, lng: 77.4126 },
  { name: "Jabalpur", state: "Madhya Pradesh", lat: 23.1608, lng: 79.9378 },
  { name: "Gwalior", state: "Madhya Pradesh", lat: 26.2183, lng: 78.1828 },
  { name: "Ujjain", state: "Madhya Pradesh", lat: 23.1760, lng: 75.7885 },
  { name: "Rewa", state: "Madhya Pradesh", lat: 24.5362, lng: 81.3037 },
  { name: "Satna", state: "Madhya Pradesh", lat: 24.6005, lng: 80.8322 },
  // Punjab
  { name: "Ludhiana", state: "Punjab", lat: 30.9010, lng: 75.8573 },
  { name: "Amritsar", state: "Punjab", lat: 31.6340, lng: 74.8723 },
  { name: "Jalandhar", state: "Punjab", lat: 31.3260, lng: 75.5762 },
  { name: "Patiala", state: "Punjab", lat: 30.3398, lng: 76.3869 },
  { name: "Mohali", state: "Punjab", lat: 30.6970, lng: 76.7218 },
  // Haryana
  { name: "Gurugram", state: "Haryana", lat: 28.4595, lng: 77.0266 },
  { name: "Faridabad", state: "Haryana", lat: 28.4089, lng: 77.3178 },
  { name: "Panipat", state: "Haryana", lat: 29.3909, lng: 76.9635 },
  { name: "Ambala", state: "Haryana", lat: 30.3782, lng: 76.7767 },
  { name: "Kurukshetra", state: "Haryana", lat: 29.9695, lng: 76.8783 },
  // Kerala
  { name: "Thiruvananthapuram", state: "Kerala", lat: 8.5241, lng: 76.9366 },
  { name: "Kochi", state: "Kerala", lat: 9.9312, lng: 76.2673 },
  { name: "Kozhikode", state: "Kerala", lat: 11.2588, lng: 75.7804 },
  // Odisha
  { name: "Bhubaneswar", state: "Odisha", lat: 20.2961, lng: 85.8245 },
  { name: "Puri", state: "Odisha", lat: 19.8135, lng: 85.8312 },
  { name: "Cuttack", state: "Odisha", lat: 20.4625, lng: 85.8830 },
  { name: "Rourkela", state: "Odisha", lat: 22.2604, lng: 84.8536 },
  // Chhattisgarh
  { name: "Raipur", state: "Chhattisgarh", lat: 21.2514, lng: 81.6296 },
  { name: "Bhilai", state: "Chhattisgarh", lat: 21.1938, lng: 81.3509 },
  { name: "Bilaspur", state: "Chhattisgarh", lat: 22.0797, lng: 82.1409 },
  // Jharkhand
  { name: "Ranchi", state: "Jharkhand", lat: 23.3441, lng: 85.3096 },
  { name: "Jamshedpur", state: "Jharkhand", lat: 22.8046, lng: 86.2029 },
  { name: "Dhanbad", state: "Jharkhand", lat: 23.7957, lng: 86.4304 },
  { name: "Bokaro", state: "Jharkhand", lat: 23.6693, lng: 86.1511 },
  { name: "Deoghar", state: "Jharkhand", lat: 24.4828, lng: 86.6958 },
  { name: "Hazaribagh", state: "Jharkhand", lat: 23.9925, lng: 85.3637 },
  { name: "Dumka", state: "Jharkhand", lat: 24.2685, lng: 87.2485 },
  // Assam & Northeast India
  { name: "Guwahati", state: "Assam", lat: 26.1158, lng: 91.7086 },
  { name: "Dibrugarh", state: "Assam", lat: 27.4728, lng: 94.9120 },
  { name: "Tezpur", state: "Assam", lat: 26.6338, lng: 92.7926 },
  { name: "Silchar", state: "Assam", lat: 24.8333, lng: 92.7789 },
  { name: "Jorhat", state: "Assam", lat: 26.7509, lng: 94.2037 },
  { name: "Agartala", state: "Tripura", lat: 23.8315, lng: 91.2868 },
  { name: "Imphal", state: "Manipur", lat: 24.8170, lng: 93.9368 },
  { name: "Shillong", state: "Meghalaya", lat: 25.5788, lng: 91.8933 },
  { name: "Aizawl", state: "Mizoram", lat: 23.7271, lng: 92.7176 },
  { name: "Kohima", state: "Nagaland", lat: 25.6751, lng: 94.1086 },
  { name: "Dimapur", state: "Nagaland", lat: 25.9091, lng: 93.7266 },
  { name: "Itanagar", state: "Arunachal Pradesh", lat: 27.0844, lng: 93.6053 },
  { name: "Gangtok", state: "Sikkim", lat: 27.3314, lng: 88.6138 },
  // Uttarakhand
  { name: "Dehradun", state: "Uttarakhand", lat: 30.3165, lng: 78.0322 },
  { name: "Haridwar", state: "Uttarakhand", lat: 29.9457, lng: 78.1642 },
  { name: "Rishikesh", state: "Uttarakhand", lat: 30.0869, lng: 78.2676 },
  { name: "Nainital", state: "Uttarakhand", lat: 29.3919, lng: 79.4542 },
  { name: "Badrinath", state: "Uttarakhand", lat: 30.7433, lng: 79.4938 },
  { name: "Kedarnath", state: "Uttarakhand", lat: 30.7346, lng: 79.0669 },
  // Himachal Pradesh
  { name: "Shimla", state: "Himachal Pradesh", lat: 31.1048, lng: 77.1734 },
  { name: "Dharamshala", state: "Himachal Pradesh", lat: 32.2190, lng: 76.3234 },
  { name: "Manali", state: "Himachal Pradesh", lat: 32.2432, lng: 77.1892 },
  // Goa
  { name: "Panaji", state: "Goa", lat: 15.4909, lng: 73.8278 },
  // UTs & Others
  { name: "Srinagar", state: "Jammu and Kashmir", lat: 34.0837, lng: 74.7973 },
  { name: "Jammu", state: "Jammu and Kashmir", lat: 32.7266, lng: 74.8570 },
  { name: "Leh", state: "Ladakh", lat: 34.1526, lng: 77.5771 },
  { name: "Chandigarh", state: "Chandigarh", lat: 30.7333, lng: 76.7794 },
  { name: "Puducherry", state: "Puducherry", lat: 11.9416, lng: 79.8083 },
  { name: "Port Blair", state: "Andaman and Nicobar", lat: 11.6234, lng: 92.7265 },
  { name: "Kavaratti", state: "Lakshadweep", lat: 10.5593, lng: 72.6358 },
  { name: "Silvassa", state: "Dadra and Nagar Haveli", lat: 20.2763, lng: 73.0083 },
  { name: "Daman", state: "Daman and Diu", lat: 20.3974, lng: 72.8328 },
  // Indian Villages
  { name: "Punsari", state: "Gujarat (Village)", lat: 23.468, lng: 73.085 },
  { name: "Mawlynnong", state: "Meghalaya (Village)", lat: 25.201, lng: 91.917 },
  { name: "Munsyari", state: "Uttarakhand (Village)", lat: 30.071, lng: 80.237 },
  { name: "Kila Raipur", state: "Punjab (Village)", lat: 30.767, lng: 75.842 },
  { name: "Shani Shingnapur", state: "Maharashtra (Village)", lat: 19.387, lng: 74.833 },
  { name: "Piplantri", state: "Rajasthan (Village)", lat: 25.111, lng: 73.811 },
  { name: "Hampi", state: "Karnataka (Village)", lat: 15.335, lng: 76.460 },
  { name: "Chorao", state: "Goa (Village)", lat: 15.539, lng: 73.861 },
  { name: "Hiware Bazar", state: "Maharashtra (Village)", lat: 19.117, lng: 74.912 },
  { name: "Odanthurai", state: "Tamil Nadu (Village)", lat: 11.311, lng: 77.014 }
];

// ─── Nepal Cities ──────────────────────────────────────────────────────────────
export const NEPAL_CITIES: City[] = [
  // Bagmati Province (Capital Region)
  { name: "Kathmandu", state: "Bagmati Pradesh, Nepal", lat: 27.7172, lng: 85.3240 },
  { name: "Lalitpur (Patan)", state: "Bagmati Pradesh, Nepal", lat: 27.6588, lng: 85.3247 },
  { name: "Bhaktapur", state: "Bagmati Pradesh, Nepal", lat: 27.6710, lng: 85.4298 },
  { name: "Kirtipur", state: "Bagmati Pradesh, Nepal", lat: 27.6765, lng: 85.2790 },
  { name: "Madhyapur Thimi", state: "Bagmati Pradesh, Nepal", lat: 27.6854, lng: 85.3868 },
  { name: "Hetauda", state: "Bagmati Pradesh, Nepal", lat: 27.4187, lng: 85.0324 },
  { name: "Bharatpur", state: "Bagmati Pradesh, Nepal", lat: 27.6833, lng: 84.4333 },
  { name: "Chitwan", state: "Bagmati Pradesh, Nepal", lat: 27.5291, lng: 84.3542 },
  { name: "Sindhuli", state: "Bagmati Pradesh, Nepal", lat: 27.2583, lng: 85.9742 },
  { name: "Ramechhap", state: "Bagmati Pradesh, Nepal", lat: 27.3255, lng: 86.0877 },
  { name: "Dolakha", state: "Bagmati Pradesh, Nepal", lat: 27.7274, lng: 86.1531 },
  // Gandaki Province
  { name: "Pokhara", state: "Gandaki Pradesh, Nepal", lat: 28.2096, lng: 83.9856 },
  { name: "Gorkha", state: "Gandaki Pradesh, Nepal", lat: 28.0000, lng: 84.6333 },
  { name: "Besisahar", state: "Gandaki Pradesh, Nepal", lat: 28.2376, lng: 84.3888 },
  { name: "Baglung", state: "Gandaki Pradesh, Nepal", lat: 28.2726, lng: 83.5883 },
  { name: "Mustang (Jomsom)", state: "Gandaki Pradesh, Nepal", lat: 28.7805, lng: 83.7262 },
  { name: "Manang", state: "Gandaki Pradesh, Nepal", lat: 28.6667, lng: 84.0167 },
  { name: "Damauli", state: "Gandaki Pradesh, Nepal", lat: 27.9643, lng: 84.2891 },
  // Lumbini Province
  { name: "Rupandehi (Bhairahawa)", state: "Lumbini Pradesh, Nepal", lat: 27.5062, lng: 83.4520 },
  { name: "Lumbini", state: "Lumbini Pradesh, Nepal", lat: 27.4833, lng: 83.2758 },
  { name: "Butwal", state: "Lumbini Pradesh, Nepal", lat: 27.7006, lng: 83.4483 },
  { name: "Tansen (Palpa)", state: "Lumbini Pradesh, Nepal", lat: 27.8658, lng: 83.5469 },
  { name: "Dang (Ghorahi)", state: "Lumbini Pradesh, Nepal", lat: 28.0294, lng: 82.4859 },
  { name: "Nepalgunj", state: "Lumbini Pradesh, Nepal", lat: 28.0500, lng: 81.6167 },
  { name: "Kapilvastu", state: "Lumbini Pradesh, Nepal", lat: 27.5667, lng: 83.0500 },
  { name: "Tulsipur", state: "Lumbini Pradesh, Nepal", lat: 28.1333, lng: 82.3000 },
  // Koshi Province (East Nepal)
  { name: "Biratnagar", state: "Koshi Pradesh, Nepal", lat: 26.4525, lng: 87.2718 },
  { name: "Dharan", state: "Koshi Pradesh, Nepal", lat: 26.8127, lng: 87.2832 },
  { name: "Itahari", state: "Koshi Pradesh, Nepal", lat: 26.6653, lng: 87.2731 },
  { name: "Ilam", state: "Koshi Pradesh, Nepal", lat: 26.9100, lng: 87.9313 },
  { name: "Taplejung", state: "Koshi Pradesh, Nepal", lat: 27.3546, lng: 87.6663 },
  { name: "Khandbari (Sankhuwasabha)", state: "Koshi Pradesh, Nepal", lat: 27.3671, lng: 87.2025 },
  { name: "Birtamod", state: "Koshi Pradesh, Nepal", lat: 26.6479, lng: 87.9977 },
  // Madhesh Province (Terai)
  { name: "Janakpur", state: "Madhesh Pradesh, Nepal", lat: 26.7288, lng: 85.9268 },
  { name: "Birgunj", state: "Madhesh Pradesh, Nepal", lat: 27.0098, lng: 84.8771 },
  { name: "Rajbiraj", state: "Madhesh Pradesh, Nepal", lat: 26.5414, lng: 86.7558 },
  { name: "Malangwa", state: "Madhesh Pradesh, Nepal", lat: 26.8609, lng: 85.5637 },
  { name: "Gaur", state: "Madhesh Pradesh, Nepal", lat: 26.7708, lng: 85.2797 },
  { name: "Jaleshwar", state: "Madhesh Pradesh, Nepal", lat: 26.6437, lng: 85.7965 },
  { name: "Kalaiya", state: "Madhesh Pradesh, Nepal", lat: 27.0323, lng: 85.0032 },
  // Sudurpashchim Province (Far West)
  { name: "Dhangadhi", state: "Sudurpashchim Pradesh, Nepal", lat: 28.6833, lng: 80.5833 },
  { name: "Mahendranagar", state: "Sudurpashchim Pradesh, Nepal", lat: 28.9667, lng: 80.1833 },
  { name: "Dipayal (Doti)", state: "Sudurpashchim Pradesh, Nepal", lat: 29.2600, lng: 81.1800 },
  { name: "Dadeldhura", state: "Sudurpashchim Pradesh, Nepal", lat: 29.2994, lng: 80.5819 },
  { name: "Baitadi", state: "Sudurpashchim Pradesh, Nepal", lat: 29.5253, lng: 80.4175 },
  // Karnali Province
  { name: "Birendranagar (Surkhet)", state: "Karnali Pradesh, Nepal", lat: 28.6000, lng: 81.6167 },
  { name: "Jumla", state: "Karnali Pradesh, Nepal", lat: 29.2744, lng: 82.1839 },
  { name: "Dailekh", state: "Karnali Pradesh, Nepal", lat: 28.8461, lng: 81.7116 },
  { name: "Dolpa (Dunai)", state: "Karnali Pradesh, Nepal", lat: 28.9714, lng: 82.8972 },
  // Hill / Mountain Pilgrimage Sites
  { name: "Namche Bazar", state: "Koshi Pradesh, Nepal", lat: 27.8053, lng: 86.7138 },
  { name: "Lukla", state: "Koshi Pradesh, Nepal", lat: 27.6869, lng: 86.7293 },
  { name: "Muktinath", state: "Gandaki Pradesh, Nepal", lat: 28.8183, lng: 83.8703 },
  { name: "Pashupatinath", state: "Bagmati Pradesh, Nepal", lat: 27.7107, lng: 85.3468 },
];

// ─── All Cities (India + Nepal) ───────────────────────────────────────────────
export const ALL_CITIES: City[] = [...INDIAN_CITIES, ...NEPAL_CITIES];

// ─── Popular Sub-places, Cantonments, Tehsils & Localities within Indian Cities ─
export const INDIAN_LOCALITIES: City[] = [
  { name: "Tezpur Cantt", state: "Assam (Tezpur)", lat: 26.6528, lng: 92.7850 },
  { name: "Kankarbagh", state: "Bihar (Patna)", lat: 25.5983, lng: 85.1611 },
  { name: "Boring Road", state: "Bihar (Patna)", lat: 25.6161, lng: 85.1155 },
  { name: "Danapur", state: "Bihar (Patna)", lat: 25.6317, lng: 85.0468 },
  { name: "Rajendra Nagar", state: "Bihar (Patna)", lat: 25.6030, lng: 85.1623 },
  { name: "Phulwari Sharif", state: "Bihar (Patna)", lat: 25.5735, lng: 85.0764 },
  { name: "Patna City (Patna Sahib)", state: "Bihar (Patna)", lat: 25.5961, lng: 85.2286 },
  { name: "Bihta", state: "Bihar (Patna)", lat: 25.5582, lng: 84.8643 },
  { name: "Barh", state: "Bihar (Patna)", lat: 25.4778, lng: 85.7097 },
  { name: "Mokama", state: "Bihar (Patna)", lat: 25.3944, lng: 85.9186 },
  { name: "Connaught Place", state: "Delhi (New Delhi)", lat: 28.6315, lng: 77.2167 },
  { name: "Dwarka", state: "Delhi (New Delhi)", lat: 28.5921, lng: 77.0460 },
  { name: "Rohini", state: "Delhi (New Delhi)", lat: 28.7495, lng: 77.0565 },
  { name: "Saket", state: "Delhi (New Delhi)", lat: 28.5245, lng: 77.2066 },
  { name: "Janakpuri", state: "Delhi (New Delhi)", lat: 28.6219, lng: 77.0878 },
  { name: "Karol Bagh", state: "Delhi (New Delhi)", lat: 28.6514, lng: 77.1907 },
  { name: "Laxmi Nagar", state: "Delhi (East Delhi)", lat: 28.6304, lng: 77.2773 },
  { name: "Shahdara", state: "Delhi (East Delhi)", lat: 28.6731, lng: 77.2890 },
  { name: "Andheri", state: "Maharashtra (Mumbai)", lat: 19.1136, lng: 72.8697 },
  { name: "Bandra", state: "Maharashtra (Mumbai)", lat: 19.0596, lng: 72.8295 },
  { name: "Borivali", state: "Maharashtra (Mumbai)", lat: 19.2307, lng: 72.8567 },
  { name: "Dadar", state: "Maharashtra (Mumbai)", lat: 19.0178, lng: 72.8478 },
  { name: "Powai", state: "Maharashtra (Mumbai)", lat: 19.1176, lng: 72.9060 },
  { name: "Kothrud", state: "Maharashtra (Pune)", lat: 18.5074, lng: 73.8077 },
  { name: "Hinjewadi", state: "Maharashtra (Pune)", lat: 18.5913, lng: 73.7389 },
  { name: "Indiranagar", state: "Karnataka (Bengaluru)", lat: 12.9784, lng: 77.6408 },
  { name: "Whitefield", state: "Karnataka (Bengaluru)", lat: 12.9698, lng: 77.7499 },
  { name: "Koramangala", state: "Karnataka (Bengaluru)", lat: 12.9352, lng: 77.6245 },
  { name: "Jayanagar", state: "Karnataka (Bengaluru)", lat: 12.9250, lng: 77.5938 },
  { name: "Banjara Hills", state: "Telangana (Hyderabad)", lat: 17.4156, lng: 78.4347 },
  { name: "Secunderabad", state: "Telangana (Hyderabad)", lat: 17.4399, lng: 78.4983 },
  { name: "Kukatpally", state: "Telangana (Hyderabad)", lat: 17.4948, lng: 78.3996 },
  { name: "T. Nagar", state: "Tamil Nadu (Chennai)", lat: 13.0418, lng: 80.2341 },
  { name: "Adyar", state: "Tamil Nadu (Chennai)", lat: 13.0012, lng: 80.2565 },
  { name: "Anna Nagar", state: "Tamil Nadu (Chennai)", lat: 13.0850, lng: 80.2101 },
  { name: "Salt Lake (Bidhannagar)", state: "West Bengal (Kolkata)", lat: 22.5867, lng: 88.4171 },
  { name: "New Town", state: "West Bengal (Kolkata)", lat: 22.5816, lng: 88.4775 },
  { name: "Gomti Nagar", state: "Uttar Pradesh (Lucknow)", lat: 26.8500, lng: 81.0000 },
  { name: "Hazratganj", state: "Uttar Pradesh (Lucknow)", lat: 26.8489, lng: 80.9462 },
  { name: "Alambagh", state: "Uttar Pradesh (Lucknow)", lat: 26.8147, lng: 80.9039 },
  { name: "Lanka", state: "Uttar Pradesh (Varanasi)", lat: 25.2768, lng: 82.9994 },
  { name: "Sigra", state: "Uttar Pradesh (Varanasi)", lat: 25.3114, lng: 82.9873 },
  { name: "Sarnath", state: "Uttar Pradesh (Varanasi)", lat: 25.3762, lng: 83.0227 },
  { name: "Sector 62", state: "Uttar Pradesh (Noida)", lat: 28.6279, lng: 77.3649 },
  { name: "Malviya Nagar", state: "Rajasthan (Jaipur)", lat: 26.8549, lng: 75.8243 },
  { name: "Vaishali Nagar", state: "Rajasthan (Jaipur)", lat: 26.9114, lng: 75.7445 },
  { name: "Vijay Nagar", state: "Madhya Pradesh (Indore)", lat: 22.7533, lng: 75.8937 },
  { name: "Bairagarh (Sant Hirdaram Nagar)", state: "Madhya Pradesh (Bhopal)", lat: 23.2712, lng: 77.3407 },
  { name: "Satellite", state: "Gujarat (Ahmedabad)", lat: 23.0260, lng: 72.5070 },
  { name: "Adajan", state: "Gujarat (Surat)", lat: 21.1959, lng: 72.7933 },
  { name: "Kankurgachi", state: "West Bengal (Kolkata)", lat: 22.5797, lng: 88.3932 }
];

function dedupeCities(items: City[]): City[] {
  const seen = new Set<string>();
  const out: City[] = [];
  for (const item of items) {
    if (!Number.isFinite(item.lat) || !Number.isFinite(item.lng)) continue;
    const key = `${item.name.toLowerCase()}|${item.lat.toFixed(2)}|${item.lng.toFixed(2)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

// Live India-wide sub-place geocoding (supports cities, mohallas, localities, colonies, blocks, tehsils, villages & PIN codes)
export async function searchIndiaPlacesRemote(query: string, signal?: AbortSignal): Promise<City[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const results: City[] = [];

  // 1. OpenStreetMap Nominatim (India country-restricted with detailed address hierarchy)
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&limit=10&addressdetails=1&q=${encodeURIComponent(q)}`,
      { signal, headers: { 'Accept-Language': 'en' } }
    );
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        for (const item of data) {
          const addr = item.address || {};
          const specific =
            addr.neighbourhood ||
            addr.suburb ||
            addr.quarter ||
            addr.residential ||
            addr.hamlet ||
            addr.isolated_dwelling ||
            addr.locality ||
            addr.village ||
            addr.town ||
            addr.city_district ||
            addr.city ||
            item.name ||
            item.display_name?.split(',')[0] ||
            q;
          const parentCity = addr.city || addr.town || addr.state_district || addr.county || '';
          const displayName =
            parentCity && !specific.toLowerCase().includes(parentCity.toLowerCase())
              ? `${specific}, ${parentCity}`
              : specific;
          const stateLabel = addr.state || 'India';
          results.push({
            name: displayName.trim(),
            state: stateLabel,
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon)
          });
        }
      }
    }
  } catch (err: any) {
    if (err?.name === 'AbortError') throw err;
  }

  // 2. Komoot Photon fallback if Nominatim yielded fewer than 4 matches
  if (results.length < 4) {
    try {
      const res = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(q + ' India')}&limit=10&lat=22.5&lon=79.0`,
        { signal }
      );
      if (res.ok) {
        const data = await res.json();
        const features = Array.isArray(data?.features) ? data.features : [];
        for (const f of features) {
          const props = f?.properties || {};
          const coords = f?.geometry?.coordinates;
          if (!Array.isArray(coords) || coords.length < 2) continue;
          const lng = Number(coords[0]);
          const lat = Number(coords[1]);
          const inIndia =
            props.countrycode === 'IN' ||
            props.country === 'India' ||
            (lat >= 6 && lat <= 38 && lng >= 68 && lng <= 98);
          if (!inIndia) continue;

          const specific = props.name || props.locality || props.district || props.city || q;
          const parentCity = props.city || props.county || props.district || '';
          const displayName =
            parentCity && !specific.toLowerCase().includes(parentCity.toLowerCase())
              ? `${specific}, ${parentCity}`
              : specific;
          const stateLabel = props.state || 'India';
          results.push({
            name: String(displayName).trim(),
            state: String(stateLabel),
            lat,
            lng
          });
        }
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') throw err;
    }
  }

  return dedupeCities(results).slice(0, 12);
}
