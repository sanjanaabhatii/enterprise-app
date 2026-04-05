import { environment } from '../../environments/environment';

export const ApiEndpoints = {
  // ********************************************MERCHANT SIDE*************************************************************
  login: () => environment.serverUrl + `api/login`,
  changePassword: () => environment.serverUrl + `api/UpdatePassword`,
  forgotPassword: () => environment.serverUrl + `api/ResetPassword`,
  userList: () => environment.serverUrl + `Home/GetUsers/GetUsers`,
  getSimList: () => environment.serverUrl + `Home/GetSims/GetSims`,
  notifications: () => environment.serverUrl + `Home/getNotifications`,
  getListOrganisationList: () => environment.serverUrl + `Account/ListSubOrganizations`,
  createSubOrganization : () => environment.serverUrl + `Account/CreateSubOrganization`,
 UpdateSubOrganization: (id: number) => environment.serverUrl + `Account/UpdateSubOrganization/${id}`,
 postSimStatus: () => environment.serverUrl + `Home/ChangeSimStatus`,
 postDataStatus: () => environment.serverUrl + `Home/ChangeSimDataStatus`,
  createUser: () => environment.serverUrl + `api/users`,
  deleteSubOrganization: (id: number) =>
    environment.serverUrl + `Account/DeleteSubOrganization/${id}`,
  generateReport: () => environment.serverUrl + `api/Report/GenerateReport`,


  

}