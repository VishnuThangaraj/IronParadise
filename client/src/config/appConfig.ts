export interface AppConfig {
  appVersion: string;
  developerName: string;
  developerEmail: string;
  developerGithubURL: string;
}

export const appVersion: string = "4.0.4";
export const developerName: string = "Vishnu Thangaraj";
export const developerEmail: string = "iamvishnuthangaraj@gmail.com";
export const developerGithubURL: string = "https://github.com/VishnuThangaraj";
export const resumeURL: string =
  "https://drive.google.com/file/d/1i2xbnUp5GJJnmEK2eIDtmu0w4-Uog2M5/view?usp=drive_link";

export const appConfig: AppConfig = {
  appVersion,
  developerName,
  developerEmail,
  developerGithubURL,
};

export default appConfig;
