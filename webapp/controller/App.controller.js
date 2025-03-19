sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/BusyIndicator",
    "sap/m/MessageBox",
  ],
  function (Controller, JSONModel, BusyIndicator, MessageBox) {
    "use strict";
    return Controller.extend("payoutdev.controller.App", {
      /**
       * onInit Function
       *
       * Initializes the controller when the view is instantiated.
       *
       * @function
       * @private
       */
      onInit: function () {
        // Set the URL from the global model
        var that = this;
        that.globalModel = that.getOwnerComponent().getModel("globalModel");
        var oModel = new JSONModel(that.globalModel);
        oModel.setSizeLimit(500);
        that.getView().setModel(oModel, "oModel");
        that.URL = that.globalModel.URL;
        // Call a function to get user information
        // this.getUserInfo();
        this.onInitializeSecurityObjects();
        this._initializeGlobalModel();
        this.loaddata();
        this.updateClock();
      },

      onSideNavButtonPress: function () {
        var oToolPage = this.byId("toolPage");
        var bSideExpanded = oToolPage.getSideExpanded();
  
        this._setToggleButtonTooltip(bSideExpanded);
  
        oToolPage.setSideExpanded(!oToolPage.getSideExpanded());
      },

      _setToggleButtonTooltip: function (bLarge) {
        var oToggleButton = this.byId('sideNavigationToggleButton');
        if (bLarge) {
          oToggleButton.setTooltip('Large Size Navigation');
        } else {
          oToggleButton.setTooltip('Small Size Navigation');
        }
      },

      _initializeGlobalModel: function () {
        var that = this;
        // const url = this.getBaseURL() + "/user-api/currentUser";
        //  var oModel = new JSONModel();
        //  var mock = {
        //    firstname: "Gokul",
        //    lastname: "M",
        //    email: "dummy.user@com",
        //    fullName: "Gokul M",
        //    displayName: "Dummy User (dummy.user@com)",
        //  };

        that
          .getUserInfo()
          .then(function () {
            return that.getUserRoleAssigned();
          })
          .then(function (groupValues) {
            return that.getPayoutSecurityRoles(groupValues);
          })
          .then(function (rolesData) {
            return that.getAuthorization(rolesData);
          })
          .then(function (aData) {
            return that._controlMenuVisibility(aData);
          })
          .then(function (oFirstVisibleMenu) {
            return that.onRouteMenuVisible(oFirstVisibleMenu);
          })
          .catch(function (error) {
            console.log("Error fetching user authorization: ", error);
          });

        // that.getUserRoleAssigned()
        //     .then(function (groupValues) {
        //         return that.getPayoutSecurityRoles(groupValues);
        //     })
        //     .then(function (rolesData) {
        //         return that.getAuthorization(rolesData);
        //     })
        //     .then(function (aData) {
        //         return that._controlMenuVisibility(aData);
        //     })
        //     .then(function (oFirstVisibleMenu) {
        //         return that.onRouteMenuVisible(oFirstVisibleMenu);
        //     })
        //     .catch(function (error) {
        //         console.log("Error during global model initialization: ", error);
        //     });
      },

      /**
       * Handles the item selection event in the navigation menu and navigates to the corresponding route.
       *
       * @function
       * @private
       * @param {sap.ui.base.Event} oEvent - The event object.
       */
      onItemSelect: function (oEvent) {
        // Get the selected item from the event parameters
        if(oEvent){
        var item = oEvent.getParameter("item");
        }
        // else
        // {
        //   this.byId("idSideNavigation").setSelectedKey("payout");
        //   item = this.byId("idSideNavigation").getSelectedItem();
        //   item   ={
        //     title: "Payout",
        //     icon: "sap-icon://loan",
        //     key: "payout",
        //     expanded: false,
            
        //   };
        // }
        // Navigate to the corresponding route based on the selected item's key
        if (item.getKey() == "payout") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent().getRouter().navTo("Routepayout");
        } else if (item.getKey() == "non-operated") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent().getRouter().navTo("Routenon-operated");
        } else if (item.getKey() == "Business_partner") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent().getRouter().navTo("RouteBusinessPartner");
        } else if (item.getKey() == "monthly_process") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcess");
        } else if (item.getKey() == "monthly_process_selection") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          // this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcessSelection");
          var oNextUIState = "OneColumn";
          this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcessSelection", { layout: oNextUIState });
        } else if (item.getKey() == "monthly_process_display") {
          var oNextUIState = "OneColumn";
          this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcessDisplay", { layout: oNextUIState });
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          // this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcessDisplay");
        } else if (item.getKey() == "recalculation_process") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent()
            .getRouter()
            .navTo("RouteRecalculationProcess");
        } else if (item.getKey() == "expense_transactions") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent()
            .getRouter()
            .navTo("RouteExpenseTransactions");
        } else if (item.getKey() == "recalculation_reasons") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent().getRouter().navTo("Routerecalculation_reasons");
        } else if (item.getKey() == "replication") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent().getRouter().navTo("RouteReplication");
        } else if (item.getKey() == "dynamic_job_scheduler") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent()
            .getRouter()
            .navTo("RouteDynamicJobScheduler");
        } else if (item.getKey() == "view_replication") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent().getRouter().navTo("RouteViewReplication");
        } else if (item.getKey() == "acdoca") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent().getRouter().navTo("RouteACDOCA");
        } else if (item.getKey() == "admin_payout_status") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent().getRouter().navTo("RouteAdminPayoutStatus");
        } else if (item.getKey() == "admin_payout_type") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent().getRouter().navTo("RouteAdminPayoutType");
        } else if (item.getKey() == "admin_alert") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent().getRouter().navTo("RouteAlert");
        } else if (item.getKey() == "report") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent().getRouter().navTo("RouteReport");
        } else if (item.getKey() == "payout_report") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent().getRouter().navTo("RoutePayoutReport");
        } else if (item.getKey() == "security_role") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent()
            .getRouter()
            .navTo("RouteSecurityRoleSelection");
        } else if (item.getKey() == "error_handling") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent()
            .getRouter()
            .navTo("RouteErrorHandlingSelection");
        } else if (item.getKey() == "audit_logs") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent().getRouter().navTo("RouteAudit_logs");
        } else if (item.getKey() == "workflow_builder") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent().getRouter().navTo("Routeworkflow_builder");
        } else if (item.getKey() == "Approval") {
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          this.getOwnerComponent().getRouter().navTo("RouteApproval");
          // this.getOwnerComponent().getRouter().navTo("RouteApproval");
        } else if (item.getKey() == "Group") {
          var oNextUIState = "OneColumn";
          this.getOwnerComponent().getRouter().navTo("RouteGroup", { layout: oNextUIState });
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
            } else if (item.getKey() == "monthly_process_job") {
              var oNextUIState = "OneColumn";
          this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcessJob", { layout: oNextUIState });
          this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
          // this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcessJob");
        } else if (item.getKey() == "reports") {
          // this.getOwnerComponent().getRouter().navTo("RouteReports");
          window.open(
            "https://sierradigitalinc.jp10.hcs.cloud.sap/sap/fpa/ui/tenants/ae599/bo/story/59A0B022384D8757F501448051CF2922",
            "_blank"
          );
        }
      },

      /**
       * Retrieves user information and sets it in the global and view models.
       * If the user information cannot be retrieved, a mock data is used.
       *
       * @function
       * @private
       */
      getUserInfo: function () {
        /**
         * Represents the user information.
         * @typedef {Object} UserInfo
         * @property {string} firstname - The user's first name.
         * @property {string} lastname - The user's last name.
         * @property {string} email - The user's email address.
         * @property {string} fullName - The user's full name.
         * @property {string} displayName - The user's display name.
         */
        var that = this;
        that.globalModel = that.getOwnerComponent().getModel("globalModel");
        var oModel = new JSONModel();
        oModel.setSizeLimit(500);
        that.getView().setModel(oModel, "oModel");

        /**
         * The URL to retrieve the current user's information.
         * @type {string}
         */
        const url = this.getBaseURL() + "/user-api/currentUser";

        /**
         * Mock user data to be used if the user information cannot be retrieved.
         * @type {UserInfo}
         */
        var mock = {
          firstname: "Gokul",
          lastname: "M",
          email: "dummy.user@com",
          fullName: "Gokul M",
          displayName: "Dummy User (dummy.user@com)",
        };
        oModel.loadData(url);
        return oModel
          .dataLoaded()
          .then(() => {
            if (!oModel.getData().email) {
              oModel.setData(mock);
            }
            this.getView().setModel(oModel, "userInfo");
            //console.log("user detail", oModel);

            var user = oModel.oData.firstname + " " + oModel.oData.lastname;
            
            this.globalModel.userinfoo = user;
            console.log("username", this.globalModel.userinfoo);
            this.globalModel.oUserDetails = oModel.oData;
            this.byId("username").setText(`Hello, ${user}`);
            // this.getUserRoleAssigned();
            // this.getAuthorization();
          })
          .catch(() => {
            oModel.setData(mock);
            this.getView().setModel(oModel, "userInfo");
          });
      },

      /**
       * Retrieves the base URL for the application.
       *
       * @function
       * @private
       * @returns {string} The base URL for the application.
       */
      getBaseURL: function () {
        /**
         * The application ID retrieved from the manifest.
         * @type {string}
         */
        var appId = this.getOwnerComponent().getManifestEntry("/sap.app/id");

        /**
         * The application path derived from the application ID.
         * @type {string}
         */
        var appPath = appId.replaceAll(".", "/");

        /**
         * The module path for the application.
         * @type {string}
         */
        var appModulePath = jQuery.sap.getModulePath(appPath);

        return appModulePath;
      },

      loaddata: function () {
        var that = this;
        jQuery.ajax({
          type: "GET",
          contentType: "application/json",
          url: that.URL + "/postjvbpdetailsbtp",
          dataType: "json",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          async: true,
          success: function (data) {},
          error: function (e) {
            console.log("error: " + e);
          },
        });
      },

      onInitializeSecurityObjects: function () {
        var that = this;
        var jsonFilePath = sap.ui.require.toUrl(
          "payoutdev/model/securityObject.json"
        );

        var oModelSecurity = new sap.ui.model.json.JSONModel();
        oModelSecurity.loadData(jsonFilePath);
        oModelSecurity.attachRequestCompleted(function () {
          that.globalModel.oUserPermissions = oModelSecurity.getData();
          that.getView().getModel("oModel").refresh(true);
        });
      },

      getUserRoleAssigned: function () {
        var that = this;
        return new Promise((resolve, reject) => {
          // let aUserData = this.globalModel.oUserDetails; //uncomment for deploy
          // let sEmail =  aUserData.email; //uncomment for deploy
          // let sEmail = "b.murugesan@sierradigitalinc.com";
           let sEmail = "g.mani@sierradigitalinc.com"; // All
          // let sEmail = "n.saravanakumar@sierradigitalinc.com"; // Payout Analyst
          // let sEmail ="v.krishnamoorthy@sierradigitalinc.com"; // Supervisior
          // let sEmail = "p.nallamuthu@sierradigitalinc.com" // IT
          jQuery.ajax({
            type: "GET",
            contentType: "application/json",
            url: that.URL + `/getUsersForRoles?UserName=${sEmail}`,
            dataType: "json",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            async: true,
            success: function (data) {
              let oData = data[0];
              let oOutput = oData; //JSON.parse(oData);
              if (oOutput.groups && oOutput.groups.length > 0) {
                const groups = oOutput.groups;
                const groupValues = groups.map((group) => group.value);
                that.oUserAssignedRole = groupValues[0];
                that.globalModel.oUserAssignedRole = groupValues;
                resolve(groups);
              } else {
                MessageBox.error("No Authorization. Please check with Admin");
              }
            },
            error: function (e) {
              reject(e);
              console.log("error: " + e);
            },
          });
        });
        
      },
      getAuthorization: function (oUserAssignedRole) {
        var that = this;
        return new Promise((resolve, reject) => {
          let sRole = oUserAssignedRole;
          jQuery.ajax({
            type: "GET",
            contentType: "application/json",
            // url: that.URL + "/getPayoutRoleInput?ROLE_DESCRIPTION='" + sRole +"'",
            url: that.URL + `/getPayoutRoleInput?ROLE_DESCRIPTION=${sRole}`,

            dataType: "json",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            async: true,
            success: function (data) {
              let oData = data;
              // that._controlMenuVisibility(oData);
              resolve(data);
            },
            error: function (e) {
              reject(error);
              console.log("error: " + e);
            },
          });
        });
      },
      getPayoutSecurityRoles: function (groupValues) {
        let that = this;
        return new Promise((resolve, reject) => {
          BusyIndicator.show();
          jQuery.ajax({
            type: "GET",

            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url: that.URL + "/getPayoutRoles",
            dataType: "json",
            success: function (data) {
              let roles = data.data;
              BusyIndicator.hide();
              //    that.getView().getModel("oModel").setProperty("/oSecurityRolesListData", data.data);
              that.globalModel.oSecurityRolesListData = data.data;
              const userGroups = groupValues.map((group) => group.display);

              const matchedRoles = roles.filter((role) =>
                userGroups.includes(role.BTP_DESCRIPTION)
              );
              const combinedDescriptions = matchedRoles
                .map((role) => `'${role.BTP_DESCRIPTION}'`)
                .join(", ");

              resolve(combinedDescriptions);
              //  that.getAuthorization(matchedRoles[0].BTP_DESCRIPTION);
              //   that.getAuthorization(combinedDescriptions);
            },
            error: function (e) {
              BusyIndicator.hide();
              reject(error);
              console.error("error: " + e); // Log error message if request fails
            },
          });
        });
      },
      _controlMenuVisibility: function (aData) {
        var that = this;
        return new Promise((resolve, reject) => {
          const permissions = {};
          let roles = aData.data;
          // Iterate through each role in the roles array
          roles.forEach((role) => {
            role.Child.forEach((child) => {
              // const prefix = role.MENU_DESCRIPTION.replace(/[\s-]/g, "_")  + "_" + child.ACTION_DESCRIPTION.replace(/ /g, "_") ;
              const prefix =
                role.MENU_DESCRIPTION.replace(/[\s-]/g, "_") +
                "_" +
                child.ACTION_DESCRIPTION.replace(/[\s-]/g, "_");

              // Update permissions, retaining the most permissive (true) setting
              permissions[`${prefix}_READ_STATUS`] =
                permissions[`${prefix}_READ_STATUS`] || child.READ_STATUS;
              permissions[`${prefix}_CREATE_STATUS`] =
                permissions[`${prefix}_CREATE_STATUS`] || child.CREATE_STATUS;
              permissions[`${prefix}_EDIT_STATUS`] =
                permissions[`${prefix}_EDIT_STATUS`] || child.EDIT_STATUS;
              permissions[`${prefix}_DELETE_STATUS`] =
                permissions[`${prefix}_DELETE_STATUS`] || child.DELETE_STATUS;
              permissions[`${prefix}_DOWNLOAD_STATUS`] =
                permissions[`${prefix}_DOWNLOAD_STATUS`] ||
                child.DOWNLOAD_STATUS;
              permissions[`${prefix}_UPLOAD_STATUS`] =
                permissions[`${prefix}_UPLOAD_STATUS`] || child.UPLOAD_STATUS;
            });
          });
          that.oModelItems = {
            selectedKey: "payout",
            navigation: [
              {
                title: "Payout",
                icon: "sap-icon://loan",
                key: "payout",
                expanded: false,
                visible: permissions.PAYOUT_PAYOUT_READ_STATUS,
              },
              {
                title: "Non-Operated Payout",
                icon: "sap-icon://monitor-payments",
                key: "non-operated",
                visible:
                  permissions.NON_OPERATED_PAYOUT_NON_OP_PAYOUT_READ_STATUS,
              },
              {
                title: "Business Partner",
                icon: "sap-icon://business-by-design",
                key: "Business_partner",
                visible:
                  permissions.BUSINESS_PARTNER_PAYOUT_CONTACT_ADDRESS_READ_STATUS,
              },
              {
                title: "Processes",
                icon: "sap-icon://appointment",
                key: "",
                expanded: true,
                visible:
                  permissions.PROCESSES_MONTHLY_PROCESS_READ_STATUS ||
                  permissions.PROCESSES_RECALCULATION_PROCESS_READ_STATUS,
                items: [
                  {
                    title: "Payout Process Review",
                    key: "monthly_process_selection",
                    visible: permissions.PROCESSES_MONTHLY_PROCESS_READ_STATUS,
                  },
                  {
                    title: "Management Approval",
                    key: "monthly_process_job",
                    visible: permissions.APPROVAL_APPROVAL_READ_STATUS,
                  },
                  {
                    title: "Recalculation Process",
                    key: "recalculation_process",
                    visible:
                      permissions.PROCESSES_RECALCULATION_PROCESS_READ_STATUS,
                  },
                ],
              },

              {
                title: "Reports",
                icon: "sap-icon://expense-report",
                key: "reports",
                expanded: true,
                visible: permissions.REPORTS_PROCESS_HISTORY_READ_STATUS,
                items: [
                  {
                    title: "Process History",
                    icon: "sap-icon://history",
                    key: "monthly_process_display",
                    visible: permissions.REPORTS_PROCESS_HISTORY_READ_STATUS,
                  },
                ],
              },
              // {
              //   title: "Approval",
              //   icon: "sap-icon://approvals",
              //   key: "Approval",
              //   visible: permissions.APPROVAL_APPROVAL_READ_STATUS,
              // },
              {
                title: "Admin",
                icon: "sap-icon://private",
                expanded: true,
                key: "admin_payout_status",
                visible:
                  permissions.ADMIN_STATUS_READ_STATUS ||
                  permissions.ADMIN_PAYOUT_TYPE_READ_STATUS ||
                  permissions.ADMIN_ALERT_MESSAGES_READ_STATUS ||
                  permissions.ADMIN_ERROR_HANDLING_SELECTION_READ_STATUS ||
                  permissions.ADMIN_JOB_SCHEDULER_READ_STATUS ||
                  permissions.ADMIN_AUDIT_LOGS_READ_STATUS ||
                  permissions.ADMIN_WORKFLOW_BUILDER_READ_STATUS ||
                  permissions.ADMIN_ROLES_AND_USERS_READ_STATUS ||
                  permissions.ADMIN_SECURITY_ROLES_READ_STATUS ||
                  permissions.ADMIN_RECALCULATION_REASON_READ_STATUS,
                items: [
                  {
                    title: "Status",
                    key: "admin_payout_status",
                    visible: permissions.ADMIN_STATUS_READ_STATUS,
                  },
                  {
                    title: "Payout Type",
                    key: "admin_payout_type",
                    visible: permissions.ADMIN_PAYOUT_TYPE_READ_STATUS,
                  },
                  // {
                  //   title: "Alert Messages",
                  //   key: "admin_alert",
                  //   visible: permissions.ADMIN_ALERT_MESSAGES_READ_STATUS,
                  // },

                  // {
                  //   title: "Error Handling Selection ",
                  //   key: "error_handling",
                  //   visible:
                  //     permissions.ADMIN_ERROR_HANDLING_SELECTION_READ_STATUS,
                  // },
                  {
                    title: "Job Scheduler",
                    key: "dynamic_job_scheduler",
                    visible: permissions.ADMIN_JOB_SCHEDULER_READ_STATUS,
                  },
                  {
                    title: "Audit Logs",
                    key: "audit_logs",
                    visible: permissions.ADMIN_AUDIT_LOGS_READ_STATUS,
                  },
                  {
                    title: "Workflow Builder",
                    key: "workflow_builder",
                    visible: permissions.ADMIN_WORKFLOW_BUILDER_READ_STATUS,
                  },
                  {
                    title: "Roles And Users",
                    key: "Group",
                    visible: permissions.ADMIN_ROLES_AND_USERS_READ_STATUS,
                  },
                  {
                    title: "Security Roles ",
                    key: "security_role",
                    visible: permissions.ADMIN_SECURITY_ROLES_READ_STATUS,
                  },
                  {
                    title: "Recalculation Reasons ",
                    key: "recalculation_reasons",
                    visible: permissions.ADMIN_RECALCULATION_REASON_READ_STATUS,
                  },
                ],
              },
            ],
          };

          console.log(permissions);
          that.globalModel.oUserPermissions = permissions;
          that.globalModel.oModelItems = that.oModelItems;
          const firstVisibleMenu = that.oModelItems.navigation.find(
            (menu) => menu.visible
          );

          // that.onRouteMenuVisible(firstVisibleMenu);

          resolve(firstVisibleMenu);
        });
      },
      onRouteMenuVisible: function (onRouteMenuVisible) {
        // Get the selected item from the event parameters
        this.getOwnerComponent().getRouter().initialize();
        var item = onRouteMenuVisible;
        // let item  = {"key" : 'recalculation_process'};
        const url = window.location.href;
        // const url = "https://fiori-dev-nr43k2ok.launchpad.cfapps.us10.hana.ondemand.com/site?siteId=4cbe0044-579f-47ab-b3fd-259bbec1b79c#Sierra_Payout-Display?sap-ui-app-id-hint=saas_approuter_payoutdev&/non-operated"
        // const url = "https://fiori-dev-nr43k2ok.launchpad.cfapps.us10.hana.ondemand.com/site?siteId=4cbe0044-579f-47ab-b3fd-259bbec1b79c#Sierra_Payout-Display?sap-ui-app-id-hint=saas_approuter_payoutdev&/monthly_process_job/50"
        const urlObject = new URL(url);
        const hash = urlObject.hash;
        const selection = hash.substring(1);
        let nonoperated = selection.includes("non-operated");
        
        let approval = selection.includes("Approval");
        let monthlyprocess = selection.includes("monthly_process_job/OneColumn")
        let monthlyprocess_refresh = selection.includes("/monthly_process_selection/OneColumn")
        // let monthlyprocessapproval = selection.match(/\/monthly_process_job\//);
        let monthlyprocessapproval = selection.match(/\/monthly_process_job\/(\d+)/);
        
        // Check if it contains "/Approval/" and extract the IDs
const approvalMatch = selection.match(/\/Approval\/([^/]+)/);
if (approvalMatch) {
  
    // Extract the IDs part (e.g., '1,2' or 'R-100004,R-100004')
  const idsString = approvalMatch[1];
  // Split the IDs into an array
let idsArray = idsString.split(",");

// Remove duplicate values
idsArray = [...new Set(idsArray)];
  
let resultString;

if (idsArray.every(id => id.startsWith("R-"))) {
// All IDs start with 'R-': Add single quotes around each and join
resultString = idsArray.map(id => `'${id}'`).join(",");
} else {
// For non-'R-' values: Return as a simple quoted string
resultString = `'${idsArray.join(",")}'`;
}

  this.globalModel.processid = resultString; // This will be '100039'

          this.getOwnerComponent().getRouter().navTo("RouteApproval");
          this.byId("idSideNavigation").setSelectedKey("Approval");
        } else if (monthlyprocessapproval){
          
          // const approvalId = selection.match(/\/monthly_process_job\/(\d+)/);
          this.globalModel.monthlyprocessID = monthlyprocessapproval[1]; // This will be '1'

          var oNextUIState = "OneColumn";
          this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcessJob", { layout: oNextUIState });
          this.byId("idSideNavigation").setSelectedKey("monthly_process_job");
        } else if(nonoperated == true){
          this.getOwnerComponent().getRouter().navTo("Routenon-operated");
        } else if(approval === true){
          this.getOwnerComponent().getRouter().navTo("RouteApproval");
        }else if(monthlyprocess === true){
          
          var oNextUIState = "OneColumn";
        this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcessJob", { layout: oNextUIState });
        }
        // else if(monthlyprocess_refresh === true){
        //   console.log("monthlyprocess", monthlyprocess);
          
        //   var oNextUIState = "";
        //   this.byId("idSideNavigation").setSelectedKey("payout");
        // // this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcessJob", { layout: oNextUIState });
        // this.onItemSelect();
        // }
         else {
          this.byId("idSideNavigation").setSelectedKey("payout");
          // Navigate to the corresponding route based on the selected item's key
          if (item.key == "payout") {
            this.getOwnerComponent().getRouter().navTo("Routepayout");
          } else if (item.key == "non-operated") {
            this.getOwnerComponent().getRouter().navTo("Routenon-operated");
          } else if (item.key == "Business_partner") {
            this.getOwnerComponent().getRouter().navTo("RouteBusinessPartner");
          } else if (item.key == "monthly_process") {
            this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcess");
          } else if (item.key == "monthly_process_selection") {
            // this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcessSelection");
              var oNextUIState = "OneColumn";
          this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcessSelection", { layout: oNextUIState });
          } else if (item.key == "monthly_process_display") {
            var oNextUIState = "OneColumn";
            this.getOwnerComponent()
              .getRouter()
              .navTo("RouteMonthlyProcessDisplay", { layout: oNextUIState });
            // this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcessDisplay");
          } else if (item.key == "recalculation_process") {
            this.getOwnerComponent()
              .getRouter()
              .navTo("RouteRecalculationProcess");
          } else if (item.key == "expense_transactions") {
            this.getOwnerComponent()
              .getRouter()
              .navTo("RouteExpenseTransactions");
          } else if (item.key == "recalculation_reasons") {
            this.getOwnerComponent().getRouter().navTo("Routerecalculation_reasons");
          } else if (item.key == "replication") {
            this.getOwnerComponent().getRouter().navTo("RouteReplication");
          } else if (item.key == "dynamic_job_scheduler") {
            this.getOwnerComponent()
              .getRouter()
              .navTo("RouteDynamicJobScheduler");
          } else if (item.key == "view_replication") {
            this.getOwnerComponent().getRouter().navTo("RouteViewReplication");
          } else if (item.key == "acdoca") {
            this.getOwnerComponent().getRouter().navTo("RouteACDOCA");
          } else if (item.key == "admin_payout_status") {
            this.getOwnerComponent()
              .getRouter()
              .navTo("RouteAdminPayoutStatus");
          } else if (item.key == "admin_payout_type") {
            this.getOwnerComponent().getRouter().navTo("RouteAdminPayoutType");
          } else if (item.key == "admin_alert") {
            this.getOwnerComponent().getRouter().navTo("RouteAlert");
          } else if (item.key == "report") {
            this.getOwnerComponent().getRouter().navTo("RouteReport");
          } else if (item.key == "payout_report") {
            this.getOwnerComponent().getRouter().navTo("RoutePayoutReport");
          } else if (item.key == "security_role") {
            this.getOwnerComponent()
              .getRouter()
              .navTo("RouteSecurityRoleSelection");
          } else if (item.key == "error_handling") {
            this.getOwnerComponent()
              .getRouter()
              .navTo("RouteErrorHandlingSelection");
          } else if (item.key == "audit_logs") {
            this.getOwnerComponent().getRouter().navTo("RouteAudit_logs");
          } else if (item.key == "workflow_builder") {
            this.getOwnerComponent().getRouter().navTo("Routeworkflow_builder");
          } else if (item.key == "Approval") {
            // this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
            this.getOwnerComponent().getRouter().navTo("RouteApproval");
            // this.getOwnerComponent().getRouter().navTo("RouteApproval");
          } else if (item.key == "Group") {
            var oNextUIState = "OneColumn";
            this.getOwnerComponent()
              .getRouter()
              .navTo("RouteGroup", { layout: oNextUIState });
          }
          // else if (item.getKey() == "monthly_process_job") {
          //   this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcessJob");
          //     }
          else if (item.key == "reports") {
            // this.getOwnerComponent().getRouter().navTo("RouteReports");
            window.open(
              "https://sierradigitalinc.jp10.hcs.cloud.sap/sap/fpa/ui/tenants/ae599/bo/story/59A0B022384D8757F501448051CF2922",
              "_blank"

              // "https://sierradigitalinc.jp10.hcs.cloud.sap/sap/fpa/ui/tenants/ae599/bo/story/E7650B07CD88A6C1830FBC4CBEDE7388" for testing env
            );
          }
          else if (item.key == "monthly_process_job") {
            var oNextUIState = "OneColumn";
        this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcessJob", { layout: oNextUIState });
      } 
        }
        var oModel = new JSONModel(this.oModelItems);
        oModel.setSizeLimit(500);
        this.getView().setModel(oModel, "oModel");
      },

      updateClock: function () {
        var that = this;
        // Update the clock's time every second
        setInterval(function () {
            var now = new Date();
            //    var utcHours = now.getUTCHours();
            //    var ampm = utcHours >= 12 ? 'PM' : 'AM';
            //    utcHours = (utcHours % 12) || 12; // Convert to 12-hour format
            //    var utcMinutes = now.getUTCMinutes().toString().padStart(2, "0");
            //    var utcSeconds = now.getUTCSeconds().toString().padStart(2, "0");
            //    var utcTimeString = utcHours + ":" + utcMinutes + ":" + utcSeconds + " " + ampm;

            // Extract UTC components from the current date
            var utcYear = now.getUTCFullYear();
            var utcMonth = (now.getUTCMonth() + 1).toString().padStart(2, "0"); // Add 1 to the month because it's 0-indexed
            var utcDay = now.getUTCDate().toString().padStart(2, "0");
            var utcHours = now.getUTCHours().toString().padStart(2, "0");
            var utcMinutes = now.getUTCMinutes().toString().padStart(2, "0");
            var utcSeconds = now.getUTCSeconds().toString().padStart(2, "0");

            // Format the UTC date and time
            var utcDateTimeString = `${utcMonth}/${utcDay}/${utcYear} ${utcHours}:${utcMinutes}:${utcSeconds}`;

            // Set the UTC time with AM/PM in the view
            that.getView().byId("digitalClockmain").setText("Server Time: " + utcDateTimeString);
        }.bind(that), 1000); // Update every 1000 milliseconds (1 second)
    },
    });
  }
);
