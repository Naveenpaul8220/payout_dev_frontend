/**
 * eslint-disable @sap/ui5-jsdocs/no-jsdoc
 */

sap.ui.define(
  [
    "sap/ui/core/UIComponent",
    "sap/ui/Device",
    "payoutdev/model/models",
    "sap/f/library",
    "sap/f/FlexibleColumnLayoutSemanticHelper",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/BusyIndicator",
    "sap/m/MessageBox",
     "sap/ui/core/routing/HashChanger"
  ],
  function (
    UIComponent,
    Device,
    models,
    fioriLibrary,
    FlexibleColumnLayoutSemanticHelper,
    JSONModel,
    BusyIndicator,
    MessageBox,
    HashChanger
  ) {
    "use strict";

    return UIComponent.extend("payoutdev.Component", {
      metadata: {
        manifest: "json",
      },

      /**
       * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
       * @public
       * @override
       */
      init: function () {
        HashChanger.getInstance().replaceHash("");
        
        var oRootPath = jQuery.sap.getModulePath("payoutdev"); // your resource root

        var oImageModel = new sap.ui.model.json.JSONModel({
          path: oRootPath,
        });

        this.setModel(oImageModel, "imageModel");

        // var jQueryScript = document.createElement('script');
        // jQueryScript.setAttribute('src', 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.10.0/jszip.js');
        // document.head.appendChild(jQueryScript);

        // var jQueryScript = document.createElement('script');
        // jQueryScript.setAttribute('src', 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.10.0/xlsx.js');
        // document.head.appendChild(jQueryScript);

        // "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"

        var jQueryScript = document.createElement("script");
        jQueryScript.setAttribute(
          "src",
          "https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js"
        );
        document.head.appendChild(jQueryScript);

        var jQueryScript = document.createElement("script");
        jQueryScript.setAttribute(
          "src",
          "https://cdn.jsdelivr.net/gh/joeymalvinni/webrtc-ip/dist/bundle.dev.js"
        );
        document.head.appendChild(jQueryScript);

        var jQueryScript = document.createElement("script");
        jQueryScript.setAttribute(
          "src",
          "https://cdn.jsdelivr.net/npm/quill@2.0.2/dist/quill.js"
        );
        document.head.appendChild(jQueryScript);

        // call the base component's init function
        UIComponent.prototype.init.apply(this, arguments);
        // this.getRouter().initialize();
        var oModel, oProductsModel, oRouter;
        oModel = new JSONModel();
        this.setModel(oModel);
        var that = this;
        this.globalModel = {
          URL: "https://poc-mc10-org-poc-mc-space10-payout-backend-re-srv.cfapps.us10-001.hana.ondemand.com",
            start: [],
          constraints: {
            end: [],
            selectedConstraintStart: "",
            selectedConstraintEnd: "",
            selectedStartDate: "",
            selectedEndDate: "",
          },
          monthlyprocessID: "",
          userinfoo: "",
          MaxID: "100000",
          equityGroup: "",
          // RecalAuto: "R-100000",
          Venture: [],
          DOI: [],
          DOI2: [],
          revenueHeader: {},
          companyList: [],
          header: [],
          companyCode: [],
          ventureList: [],
          ventureList1: [],
          ventureList2: [],
          ventureList3: [],
          PayoutProvisionHeaderData: [],
          additionalfields: [],
          payoutCompanyNameList: [],
          payoutVentureList: [],
          payoutWellNameList: [],
          payoutOwnerNameList: [],
          payoutBPODOIList: [],
          payoutAPODOIList: [],
          payoutFrequencyList: [],
          LoadBaladj1: [],
          BalAdjLineItemTotal: "",
          BalAdjLineItem: [
            {
              FormType: "Bal",
              FormNum: "Bal_001",
              GLAccount: "",
              Description: "",
              Amount: "",
              FundApproved: 0,
              readOnly: false,
            },
          ],
          PayOutProvisionsLineItem: [],
          PayoutAddPayoutType: [],
          PayoutAddStatus: [],
          PayoutAddFrequency: [],
          PayoutFilterAll: [],
          PayoutTableData: [],
          PayoutID: "0000001",
          PayoutVenture: [],
          PayoutidList: [],
          Payoutcostcenteradd: [],
          costcenteradd: [],
          PayoutProvison: " ",
          CompanyProvison: " ",
          VentureProvison: " ",
          BeginDate: " ",
          EndDate: " ",
          JOADetails: "",
          Geolocation: [],
          Welldetails: [],
          LoadProvision: [],
          ProvisionGroup: "01",
          ProvisionGroupTableData: [],
          Exceluploader: [],
          payoutviewsummary: [],
          LoadBaladj: [],
          LoadCostCenter: [],
          GroupFilter: [],
          LoadProvisionFilter: [],
          LoadCostCenterFilter: [],
          LoadCostCenterFilter1: [],
          LoadCostCenterViewSummaryList: [],
          LoadCostCenterViewSummaryList_btp: [],
          GLDisplay: [],
          StatusType: [],
          PayoutType: [],
          payouttypeviewsummary: [],
          penaltycategory: [],
          AssignGLPenaltyCategory: [],
          glTableData: [],
          MaxPenaltyGroupID: "",
          payoutID_Provision: "",
          ProvisionGroupTableData: [],
          BTPGLItems: [],
          PayoutGLL: [],
          PayoutVentureGL: [],
          PayoutVentureGLL: [],
          PayoutPenaltyGLL: [],
          ProvisionOwnerData: [],
          PROVISION_GROUP_ID: "",
          ProvisionGroupId: "",
          PayoutStatusFilter: [],
          PayoutTypeFilter: [],
          PenaltyPercentage: [],
          EquityGroupList: [],
          AlertData: [],
          AlertTypeData: [],
          Alertviewsummary: [],
          PayoutStartDate: [],
          SignPercentage: " ",
          NonSignPercentage: " ",
          PayoutCostcenterall: [],
          CompanyCodeFilter: "",
          VentureFilter: "",
          StatusFilter: "",
          TypeFilter: "",
          PayoutCostcenter3: "",
          StartDateFilter: "",
          EndDateFilter: "",
          PayoutTableDataCount: "",
          PraBADetails: [],
          penalityID: "",
          penalityDesc: "",
          companyCode: "",
          JVBPnum: "",
          selectedprovision: [],
          assignownerlen: "",
          provisionlen: "",
          processId: "",
          roleid: [],
          role_id: [],
          Stage: "",
          roleidsave: [],
          emaillist: [],
          oModelItems: [],
          oSecurityRolesListData: [],
          cancelflag: ""
        };

        this.setModel(this.globalModel, "globalModel");
        // document.body.style.zoom = "80%";
        this.URL = this.globalModel.URL;

        oRouter = this.getRouter();
        oRouter.attachBeforeRouteMatched(this._onBeforeRouteMatched, this);
        // oRouter.initialize();
        this.setModel(models.createDeviceModel(), "device");

        // model for handling layout
        this.setModel(new JSONModel({ layout: "OneColumn" }), "layoutMod");
        // this._initializeGlobalModel();
        //  oRouter = this.getRouter();
        //                 oRouter.attachBeforeRouteMatched(this._onBeforeRouteMatched, this);
        //                 oRouter.initialize();
      },

      getHelper: function () {
        return this._getFcl().then(function (oFCL) {
          var oSettings = {
            defaultTwoColumnLayoutType:
              fioriLibrary.LayoutType.TwoColumnsMidExpanded,
            defaultThreeColumnLayoutType:
              fioriLibrary.LayoutType.ThreeColumnsMidExpanded,
          };
          return FlexibleColumnLayoutSemanticHelper.getInstanceFor(
            oFCL,
            oSettings
          );
        });
      },

      _onBeforeRouteMatched: function (oEvent) {
        var oModel = this.getModel(),
          sLayout = oEvent.getParameters().arguments.layout,
          oNextUIState;

        // If there is no layout parameter, query for the default level 0 layout (normally OneColumn)
        if (!sLayout) {
          this.getHelper().then(function (oHelper) {
            oNextUIState = oHelper.getNextUIState(0);
            oModel.setProperty("/layout", oNextUIState.layout);
          });
          return;
        }

        oModel.setProperty("/layout", sLayout);
      },

      _getFcl: function () {
        return new Promise(
          function (resolve, reject) {
            var oFCL = this.getRootControl().byId("flexibleColumnLayout");
            if (!oFCL) {
              this.getRootControl().attachAfterInit(function (oEvent) {
                resolve(oEvent.getSource().byId("flexibleColumnLayout"));
              }, this);
              return;
            }
            resolve(oFCL);
          }.bind(this)
        );
      },
      //             getUserInfo: function() {
      //                 /**
      //                  * Represents the user information.
      //                  * @typedef {Object} UserInfo
      //                  * @property {string} firstname - The user's first name.
      //                  * @property {string} lastname - The user's last name.
      //                  * @property {string} email - The user's email address.
      //                  * @property {string} fullName - The user's full name.
      //                  * @property {string} displayName - The user's display name.
      //                  */
      //                     var that = this;
      //                     // that.globalModel = that.getOwnerComponent().getModel("globalModel");

      //                    const url = this.getBaseURL() + "/user-api/currentUser";
      //                    var oModel= new JSONModel();
      //                     var mock = {
      //                       firstname: "Gokul",
      //                       lastname: "M",
      //                       email: "dummy.user@com",
      //                       fullName: "Gokul M",
      //                       displayName: "Dummy User (dummy.user@com)"
      //                     };
      //                     oModel.loadData(url);
      //                     oModel.dataLoaded()
      //                       .then(() => {
      //                         if (!oModel.getData().email) {
      //                           oModel.setData(mock);
      //                         }
      //                         // this.getView().setModel(oModel, "userInfo");
      //                         //console.log("user detail", oModel);

      //                         var user = oModel.oData.firstname + " " + oModel.oData.lastname;
      //                         this.globalModel.userinfoo = user;
      //                         console.log("username", this.globalModel.userinfoo);
      //                         this.globalModel.oUserDetails =oModel.oData;
      //                         this.getUserRoleAssigned().then(function(groupValues) {

      //                     this.getPayoutSecurityRoles(groupValues);
      //                 }.bind(this)).catch(function(error) {

      //                     console.error('Error fetching user info:', error);
      //                 });
      //                       })
      //                       .catch(() => {
      //                         oModel.setData(mock);
      //                         // this.getView().setModel(oModel, "userInfo");
      //                       });
      //                   },

      //                   /**
      //  * Retrieves the base URL for the application.
      //  *
      //  * @function
      //  * @private
      //  * @returns {string} The base URL for the application.
      //  */
      //     getBaseURL: function() {
      //       /**
      //    * The application ID retrieved from the manifest.
      //    * @type {string}
      //    */
      //   var appId = this.getManifestEntry("/sap.app/id");

      //   /**
      //    * The application path derived from the application ID.
      //    * @type {string}
      //    */
      //   var appPath = appId.replaceAll(".", "/");

      //   /**
      //    * The module path for the application.
      //    * @type {string}
      //    */
      //   var appModulePath = jQuery.sap.getModulePath(appPath);

      //   return appModulePath;
      //     },
      //                   getUserRoleAssigned: function(){
      //                     var deferred = jQuery.Deferred();
      //                     var that = this;
      //                      let aUserData = this.globalModel.oUserDetails; //uncomment for deploy
      //                      let sEmail =  aUserData.email; //uncomment for deploy
      //                     //  let sEmail = "b.murugesan@sierradigitalinc.com";
      //                   //  let sEmail = "g.mani@sierradigitalinc.com";
      //                     // let sEmail = "n.saravanakumar@sierradigitalinc.com";
      //                     // let sEmail ="v.krishnamoorthy@sierradigitalinc.com";
      //                     jQuery.ajax({
      //                       type: "GET",
      //                       contentType: "application/json",
      //                       url: that.URL + "/getUsersForRoles?UserName=" + sEmail,
      //                       dataType: "json",
      //                       headers: {
      //                         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
      //                     },
      //                       async: true,
      //                       success: function (data) {
      //                         let oData = data[0];
      //                        let oOutput = oData;//JSON.parse(oData);
      //                        if ( oOutput.groups && oOutput.groups.length > 0) {
      //                         const groups = oOutput.groups;
      //                         const groupValues = groups.map(group => group.value);
      //                         that.oUserAssignedRole = groupValues[0];
      //                         deferred.resolve(groups);

      //                     } else {
      //                        MessageBox.error("No Authorization. Please check with Admin")
      //                     }
      //                       },
      //                       error: function (e) {
      //                               console.log("error: " + e);
      //                       }
      //                     });
      //                     return deferred.promise();
      //                   },
      //                   getAuthorization: function(oUserAssignedRole){
      //                     var that = this;

      //                     let sRole = oUserAssignedRole;
      //                     jQuery.ajax({
      //                       type: "GET",
      //                       contentType: "application/json",
      //                       // url: that.URL + "/getPayoutRoleInput?ROLE_DESCRIPTION='" + sRole +"'",
      //                       url: that.URL + "/getPayoutRoleInput?ROLE_DESCRIPTION=" + sRole ,

      //                       dataType: "json",
      //                       headers: {
      //                         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
      //                     },
      //                       async: true,
      //                       success: function (data) {
      //                         let oData = data;
      //                        that._controlMenuVisibility(oData);

      //                       },
      //                       error: function (e) {
      //                               console.log("error: " + e);
      //                       }
      //                     });
      //                   },
      //                   getPayoutSecurityRoles:function(groupValues){
      //                     let that= this;
      //                     BusyIndicator.show();
      //                     jQuery.ajax({
      //                         type: "GET",

      //                         headers: {
      //                             auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
      //                         },
      //                         contentType: "application/json",
      //                         url: that.URL + "/getPayoutRoles",
      //                         dataType: "json",
      //                         success: function (data) {
      //                           let roles= data.data
      //                             BusyIndicator.hide();
      //                         //    that.getView().getModel("oModel").setProperty("/oSecurityRolesListData", data.data);
      //                         that.globalModel.oSecurityRolesListData = data.data;
      //                         const userGroups = groupValues.map(group => group.display);

      //                          const matchedRoles = roles.filter(role => userGroups.includes(role.BTP_DESCRIPTION));
      //                          const combinedDescriptions = matchedRoles.map(role => `'${role.BTP_DESCRIPTION}'`).join(', ');

      //                           //  that.getAuthorization(matchedRoles[0].BTP_DESCRIPTION);
      //                           that.getAuthorization(combinedDescriptions);
      //                         },
      //                         error: function (e) {
      //                             BusyIndicator.hide();

      //                             console.error("error: " + e); // Log error message if request fails
      //                         }
      //                     });

      //                 },
      //                 _controlMenuVisibility: function(aData) {
      //                     const permissions = {};
      //                   let roles =  aData.data;
      //                   // Iterate through each role in the roles array
      //                   roles.forEach(role => {
      //                     role.Child.forEach(child => {
      //                       // const prefix = role.MENU_DESCRIPTION.replace(/[\s-]/g, "_")  + "_" + child.ACTION_DESCRIPTION.replace(/ /g, "_") ;
      //                       const prefix = role.MENU_DESCRIPTION.replace(/[\s-]/g, "_") + "_" + child.ACTION_DESCRIPTION.replace(/[\s-]/g, "_") ;

      //                       // Update permissions, retaining the most permissive (true) setting
      //                       permissions[`${prefix}_READ_STATUS`] = permissions[`${prefix}_READ_STATUS`] || child.READ_STATUS;
      //                       permissions[`${prefix}_CREATE_STATUS`] = permissions[`${prefix}_CREATE_STATUS`] || child.CREATE_STATUS;
      //                       permissions[`${prefix}_EDIT_STATUS`] = permissions[`${prefix}_EDIT_STATUS`] || child.EDIT_STATUS;
      //                       permissions[`${prefix}_DELETE_STATUS`] = permissions[`${prefix}_DELETE_STATUS`] || child.DELETE_STATUS;
      //                       permissions[`${prefix}_DOWNLOAD_STATUS`] = permissions[`${prefix}_DOWNLOAD_STATUS`] || child.DOWNLOAD_STATUS;
      //                       permissions[`${prefix}_UPLOAD_STATUS`] = permissions[`${prefix}_UPLOAD_STATUS`] || child.UPLOAD_STATUS;
      //                     });
      //                   });
      //                     this.oModelItems = {
      //                       selectedKey: "payout",
      //                       navigation: [{
      //                           title: "Payout",
      //                           icon: "sap-icon://loan",
      //                           key: "payout",
      //                           expanded: false,
      //                           visible :permissions.PAYOUT_PAYOUT_READ_STATUS,
      //                         },
      //                         {
      //                           title: "Non-Operated Payout",
      //                           icon: "sap-icon://monitor-payments",
      //                           key: "non-operated",
      //                           visible :permissions.NON_OPERATED_PAYOUT_NON_OP_PAYOUT_READ_STATUS,
      //                         },
      //                         {
      //                           title: "Business Partner",
      //                           icon: "sap-icon://business-by-design",
      //                           key: "Business_partner",
      //                           visible :permissions.BUSINESS_PARTNER_PAYOUT_CONTACT_ADDRESS_READ_STATUS,
      //                         },
      //                         {
      //                           title: "Processes",
      //                           icon: "sap-icon://appointment",
      //                           key: "",
      //                           expanded: true,
      //                           visible :permissions.PROCESSES_MONTHLY_PROCESS_READ_STATUS || permissions.PROCESSES_RECALCULATION_PROCESS_READ_STATUS,
      //                           items: [

      //                             {
      //                               title: "Monthly Process",
      //                               key: "monthly_process_selection",
      //                               visible :permissions.PROCESSES_MONTHLY_PROCESS_READ_STATUS,
      //                             }, {
      //                               title: "Recalculation Process",
      //                               key: "recalculation_process",
      //                               visible :permissions.PROCESSES_RECALCULATION_PROCESS_READ_STATUS,

      //                             },

      //                           ]
      //                         },

      //                         {
      //                           title: "Reports",
      //                           icon: "sap-icon://expense-report",
      //                           key: "reports",
      //                           expanded: true,
      //                           visible :permissions.REPORTS_PROCESS_HISTORY_READ_STATUS,
      //                           items: [{
      //                             title: "Process History",
      //                             icon: "sap-icon://history",
      //                             key: "monthly_process_display",
      //                             visible :permissions.REPORTS_PROCESS_HISTORY_READ_STATUS
      //                             },
      //                           ]
      //                         },
      //                         {
      //                           title: "Approval",
      //                           icon: "sap-icon://approvals",
      //                           key: "Approval",
      //                           visible :permissions.APPROVAL_APPROVAL_READ_STATUS
      //                         },
      //                         {
      //                           title: "Admin",
      //                           icon: "sap-icon://private",
      //                           expanded: true,
      //                           visible :permissions.ADMIN_STATUS_READ_STATUS || permissions.ADMIN_PAYOUT_TYPE_READ_STATUS ||
      //                                   permissions.ADMIN_ALERT_MESSAGES_READ_STATUS || permissions.ADMIN_ERROR_HANDLING_SELECTION_READ_STATUS
      //                                   || permissions.ADMIN_JOB_SCHEDULER_READ_STATUS || permissions.ADMIN_AUDIT_LOGS_READ_STATUS || permissions.ADMIN_WORKFLOW_BUILDER_READ_STATUS
      //                                   || permissions.ADMIN_ROLES_AND_USERS_READ_STATUS || permissions.ADMIN_SECURITY_ROLES_READ_STATUS,
      //                           items: [{
      //                               title: "Status",
      //                               key: "admin_payout_status",
      //                               visible :permissions.ADMIN_STATUS_READ_STATUS,
      //                             },
      //                             {
      //                               title: "Payout Type",
      //                               key: "admin_payout_type",
      //                               visible :permissions.ADMIN_PAYOUT_TYPE_READ_STATUS
      //                             },
      //                             {
      //                               title: "Alert Messages",
      //                               key: "admin_alert",
      //                               visible :permissions.ADMIN_ALERT_MESSAGES_READ_STATUS
      //                             },

      //                             {
      //                               title: "Error Handling Selection ",
      //                               key: "error_handling",
      //                               visible :permissions.ADMIN_ERROR_HANDLING_SELECTION_READ_STATUS
      //                             },{
      //                               title: "Job Scheduler",
      //                               key: "dynamic_job_scheduler",
      //                               visible :permissions.ADMIN_JOB_SCHEDULER_READ_STATUS
      //                             },
      //                             {
      //                               title: "Audit Logs",
      //                               key: "audit_logs",
      //                               visible :permissions.ADMIN_AUDIT_LOGS_READ_STATUS
      //                             },
      //                             {
      //                               title: "Workflow Builder",
      //                               key: "workflow_builder",
      //                               visible :permissions.ADMIN_WORKFLOW_BUILDER_READ_STATUS
      //                             },
      //                             {
      //                               title: "Roles And Users",
      //                               key: "Group",
      //                               visible :permissions.ADMIN_ROLES_AND_USERS_READ_STATUS
      //                             },
      //                             {
      //                               title: "Security Roles ",
      //                               key: "security_role",
      //                               visible :permissions.ADMIN_SECURITY_ROLES_READ_STATUS
      //                             },
      //                           ]
      //                         }
      //                       ]
      //                     };

      //                     console.log("permissions", permissions);
      //                     this.globalModel.oUserPermissions= permissions;
      //                     this.globalModel.oModelItems = this.oModelItems;
      //                     const firstVisibleMenu = this.oModelItems.navigation.find(menu => menu.visible);

      //                   },
    });
  }
);
