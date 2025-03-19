sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/library",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/Fragment",
    "sap/m/MessageToast",
    "sap/ui/core/BusyIndicator",
    "sap/m/MessageBox",
    "payoutdev/model/formatter",
    "sap/ui/Device",
    "sap/ui/model/Sorter","sap/m/Dialog",
    "sap/m/Button",
    "sap/m/DatePicker","sap/m/library",
	"sap/m/Text"
  ],
  function (
    Controller,
    coreLibrary,
    JSONModel,
    Fragment,
    MessageToast,
    BusyIndicator,
    MessageBox,
    formatter,
    Device,
    Sorter, Dialog, Button, DatePicker, mobileLibrary, Text
  ) {
    "use strict";
    	// shortcut for sap.m.ButtonType
	var ButtonType = mobileLibrary.ButtonType;

	// shortcut for sap.m.DialogType
	var DialogType = mobileLibrary.DialogType;
    // shortcut for sap.ui.core.ValueState
    var ValueState = coreLibrary.ValueState;
    var sResponsivePaddingClasses =
      "sapUiResponsivePadding--header sapUiResponsivePadding--content sapUiResponsivePadding--footer";
    return Controller.extend("payoutdev.controller.wbs_provision_page", {
      formatter: formatter,

      /**
       * Initializes the controller.
       * Fetches necessary resources, sets up models, and triggers initial data loading functions.
       *
       * @function
       * @public
       */
      onInit: function () {
        // Get the resource bundle for internationalization
        this.oResourceBundle = this.getOwnerComponent()
          .getModel("i18n")
          .getResourceBundle();

        // Get references to owner component, router, and attach route matched event
        this.oOwnerComponent = this.getOwnerComponent();
        this.oRouter = sap.ui.core.UIComponent.getRouterFor(this).getRoute(
          "RouteWBSProvisionPage"
        );
        this.oRouter.attachMatched(this.onRouteMatched, this);

        // Get global model and set it to the view
        this.globalModel = this.getOwnerComponent().getModel("globalModel");
        var oModel = new JSONModel(this.globalModel);
        oModel.setSizeLimit(500);
        this.getView().setModel(oModel, "oModel");

        // Get URL from global model
        this.URL = this.globalModel.URL;

        // Trigger initial data loading functions
        // this.onLoadPayoutProvisionGroupID();
        this.onProvisionGl();
        this.onLoadAssignOwners();

        // Keeps reference to any of the created sap.m.ViewSettingsDialog-s in this sample
        this._mViewSettingsDialogs = {};
      },

      handleLiveChange: function (oEvent) {
        var oInput = oEvent.getSource();
        var value = oInput.getValue();

        // Allow only numbers, period (.), and negative sign (-)
        value = value.replace(/[^0-9\-.]/g, "");
        // Limit to a maximum of one period
        value = value.replace(/\./g, function (match, offset, string) {
          return offset === string.indexOf(".") ? match : "";
        });
        oInput.setValue(value);
        if (!value) {
          MessageToast.show("Please select the numerical value");
        }
      },

      /**
       * Handles the route matched event.
       * Retrieves parameters from the route and performs actions based on the parameters.
       *
       * @function
       * @param {sap.ui.base.Event} oEvent - The route matched event object.
       * @public
       */
      onRouteMatched: function (oEvent) {
        // Retrieve parameters from the route
        var oArguments = oEvent.getParameter("arguments");
        var oTable = this.getView().byId("idProvisionGroupTable");
        oTable.clearSelection();
        // Set payoutID based on the retrieved parameters
        this.payoutID = oArguments.payoutid;        
        this.recal = oArguments.recal;
        // Get global model and set it to the view
        this.globalModel = this.getOwnerComponent().getModel("globalModel");
        var oModel = new JSONModel(this.globalModel);
        oModel.setSizeLimit(500);
        this.getView().setModel(oModel, "oModel");

        // Set payoutID_Provision in the global model and refresh the view model
        this.globalModel.payoutID_Provision = this.payoutID;
        this.globalModel.PayoutProvison = this.payoutID;
        this.getView().getModel("oModel").refresh();

        // Trigger the function to load payout provision group ID
        this.onLoadPayoutProvisionGroupID();
        this.monthlylen = this.globalModel.monthlylen;
        this.carriedintrest = 1;
        // Clear the values in Signatory and Non-Signatory input fields.
        this.enddatedialog = ""; 
        this.byId("idSign").setValue("");
        this.byId("idNonSign").setValue();
        if (this.recal == "true") {
          this.byId("egnote").setVisible(false);
          this.byId("recalfooter").setShowFooter(true);
          this.byId("idgofinalrecap").setVisible(true);
          this.byId("idrecalcancel").setVisible(true);
          this.byId("idmonthlyprocess").setVisible(false);
          this.gotofinal = "nochanges"
          if (this.globalModel.reason == "Provision Group Correction") {
            if (!this.oInfoMessageDialog) {
              this.oInfoMessageDialog = new Dialog({
                type: DialogType.Message,
                title: "Information",
                state: ValueState.Information,
                content: new Text({ text: "Based on your requirements, please update the Provision Group header, Partner Details and/or Penalty percentages." }),
                beginButton: new Button({
                  type: ButtonType.Emphasized,
                  text: "OK",
                  press: function () {
                    this.oInfoMessageDialog.close();
                  }.bind(this)
                })
              });
            }
            this.oInfoMessageDialog.open();
          }
        } else if (this.recal == "Egvalidation") {
          let equityGroup = this.globalModel.equityGroup;
          this.byId("egnote").setVisible(true);
          this.byId("egnote").setText(`Equity Group ${equityGroup} has not been associated with the Provision Group.Please create a Provision Group for Equity Group ${equityGroup}`);
          this.byId("recalfooter").setShowFooter(true);
          this.byId("idmonthlyprocess").setVisible(true);
          this.byId("idgofinalrecap").setVisible(false);
          this.byId("idrecalcancel").setVisible(true);       
          
        } else {
          this.byId("recalfooter").setShowFooter(false);
          this.byId("egnote").setVisible(false);
          this.globalModel.provisionstate = ""
        }
      },

      /**
       * onPressSwitch Function
       *
       * Handles the press event of a switch to toggle between revenue and expense cost centers.
       *
       * @function
       * @private
       */
      onPressSwitch: function () {
        // Reference to the current context
        var that = this;

        // Get the state of the switch
        var state = this.byId("switch").getState();

        // Toggle between revenue and expense cost centers
        if (state === true) {
          that.byId("table23").setVisible(false);
          that.byId("revnuetable").setVisible(true);
          // Update cost centers to revenue-related values
          // that.globalModel.LoadCostCenterViewSummaryList_btp_WBS.data.forEach(element => {
          //     if (element.REVENUE_COST_CENTER) {
          //         element.COST_CENTER_WBS = element.REVENUE_COST_CENTER;
          //     }
          //     if (element.REVENUE_COST_CENTER_NAME) {
          //         element.COST_CENTER_NAME_WBS = element.REVENUE_COST_CENTER_NAME;
          //     }
          //     if (element.REVENUE_COST_CENTER_DESCRIPTION) {
          //         element.COST_CENTER_DESCRIPTION_WBS = element.REVENUE_COST_CENTER_DESCRIPTION;
          //     }

          //     if (element.REVENUE_COST_CENTER === "") {
          //         element.COST_CENTER_WBS = "";
          //     }
          //     if (element.REVENUE_COST_CENTER_NAME === "") {
          //         element.COST_CENTER_NAME_WBS = "";
          //     }
          //     if (element.REVENUE_COST_CENTER_DESCRIPTION === "") {
          //         element.COST_CENTER_DESCRIPTION_WBS = "";
          //     }
          // });
        } else {
          that.byId("table23").setVisible(true);
          that.byId("revnuetable").setVisible(false);
          // Update cost centers to expense-related values
          // that.globalModel.LoadCostCenterViewSummaryList_btp_WBS.data.forEach(element => {
          //     if (element.EXPENSE_COST_CENTER) {
          //         element.COST_CENTER_WBS = element.EXPENSE_COST_CENTER;
          //     }
          //     if (element.EXPENSE_COST_CENTER_NAME) {
          //         element.COST_CENTER_NAME_WBS = element.EXPENSE_COST_CENTER_NAME;
          //     }
          //     if (element.EXPENSE_COST_CENTER_DESCRIPTION) {
          //         element.COST_CENTER_DESCRIPTION_WBS = element.EXPENSE_COST_CENTER_DESCRIPTION;
          //     }

          //     if (element.EXPENSE_COST_CENTER === "") {
          //         element.COST_CENTER_WBS = "";
          //     }
          //     if (element.EXPENSE_COST_CENTER_NAME === "") {
          //         element.COST_CENTER_NAME_WBS = "";
          //     }
          //     if (element.EXPENSE_COST_CENTER_DESCRIPTION === "") {
          //         element.COST_CENTER_DESCRIPTION_WBS = "";
          //     }
          // });
        }
        // Refresh the model to reflect the changes
        that.getView().getModel("oModel").refresh();
      },

      /**
       * Handles the save action for editing provision details.
       * Retrieves input values, confirms the update, and triggers the update via AJAX call.
       *
       * @function
       * @private
       */
      onSaveProvisionEdit: function () {
        var that = this;

        // Get translated texts from resource bundle
        var sTextUpdateConfirm = that.oResourceBundle.getText("UpdateConfirm");
        var sTextUpdatedConfirm = that.oResourceBundle.getText("ProvisionUpdated");
        var sTextRequiredfieldnotempty = that.oResourceBundle.getText("Requiredfieldnotempty");

        // Get necessary input values
        var PayoutID = that.globalModel.payoutID_Provision;
        var groupID = that.byId("txtProvisionGroupID").getValue();
        var CarriedInterest = that.byId("CarriedInterestedit").getValue();
        
        var PROVISION_GROUP_ID = that.byId("txtProvisionGroupID").getValue();
        var PROVISION_GROUP_DESCRIPTION = that.byId("txtProvisionGroupDesc").getValue();
        var STATUS_CODE = that.byId("payoutstatusedit").getSelectedKey();
        var BEGIN_DATE = this.byId("startdate").getValue();
        var dataArray = BEGIN_DATE.split("/");
        var START_DATE = dataArray[2] + "/" + dataArray[0] + "/" + dataArray[1];
        let valstartdate = dataArray[2] + dataArray[0]
        var END_DATE = this.byId("enddate").getValue();
        var dataArray = END_DATE.split("/");
        var END_DATE = dataArray[2] + "/" + dataArray[0] + "/" + dataArray[1];
        
        const maxLength = 10;
        if (CarriedInterest.length > maxLength) {
          CarriedInterest = CarriedInterest.slice(0, maxLength); // Trim to maxLength characters
        } else {
          CarriedInterest = CarriedInterest.padEnd(maxLength, "0"); // Pad with '0's if shorter than maxLength
        }
        if (CarriedInterest == 1000000000) {
          // Convert CarriedInterest to a numerical value
          var CarriedInterestNum = (CarriedInterest / 1000000000).toFixed(8);
          
        } else if (CarriedInterest < 100000000) {
          var CarriedInterestNum = CarriedInterest;
        }
        if (CarriedInterest > 100000000 || CarriedInterest > 1.0) {
          //MessageBox.error("Please enter a value less than or equal to 1.00000000 in the Carried Interest")
          var CarriedInterestNum = "";
        }
        if (that.olddata.startdate == BEGIN_DATE) {
        if (START_DATE < END_DATE) {
          if (CarriedInterestNum !== "") {
            // Prepare data for the request
            let formData = {
              requestBody: {
                PROVISION_GROUP_ID: PROVISION_GROUP_ID,
                PROVISION_GROUP_DESCRIPTION: PROVISION_GROUP_DESCRIPTION,
                STATUS_CODE: STATUS_CODE,
                CARRIED_INTERST: CarriedInterestNum ? CarriedInterestNum : 0,
                START_DATE: START_DATE,
                END_DATE: END_DATE,
                PROVISION_TYPE: that.byId("wbsid").getValue(),
              },
            };

            let provisioneditauditlogs = [
              {
                CREATED_BY: that.globalModel.userinfoo,
                REQUEST_MODE: "UPDATE",
                DESCRIPTION: `The Description for the Provision ID ${PROVISION_GROUP_ID} associated with the Payout ID ${PayoutID} has been updated`,
                OLD_VALUE: that.description,
                NEW_VALUE: PROVISION_GROUP_DESCRIPTION,
              },
              {
                CREATED_BY: that.globalModel.userinfoo,
                REQUEST_MODE: "UPDATE",
                DESCRIPTION: `The Begin Date for the Provision ID ${PROVISION_GROUP_ID} associated with the Payout ID ${PayoutID} has been updated`,
                OLD_VALUE: that.begindate,
                NEW_VALUE: BEGIN_DATE,
              },

              {
                CREATED_BY: that.globalModel.userinfoo,
                REQUEST_MODE: "UPDATE",
                DESCRIPTION: `The End Date for the Provision ID ${PROVISION_GROUP_ID} associated with the Payout ID ${PayoutID} has been updated`,
                OLD_VALUE: that.alldata.enddate,
                NEW_VALUE: END_DATE,
              },
              {
                CREATED_BY: that.globalModel.userinfoo,
                REQUEST_MODE: "UPDATE",
                DESCRIPTION: `The Status for the Provision ID ${PROVISION_GROUP_ID} associated with the Payout ID ${PayoutID} has been updated`,
                OLD_VALUE: that.alldata.status,
                NEW_VALUE: STATUS_CODE,
              },
            ];

            provisioneditauditlogs = provisioneditauditlogs.filter(
              (log) => log.OLD_VALUE !== log.NEW_VALUE
            );
            if (
              PROVISION_GROUP_DESCRIPTION == "" ||
              STATUS_CODE == "" ||
              START_DATE == "" ||
              END_DATE == ""
            ) {
              MessageBox.warning(sTextRequiredfieldnotempty);
            } else {
              // Show confirmation dialog
              // Show BusyIndicator during the asynchronous operation
          BusyIndicator.show(0);

          // Simulate an asynchronous operation with a timeout
          setTimeout(function () {
            // Hide BusyIndicator after the timeout
            BusyIndicator.hide();
            if (CarriedInterestNum == "0000000000") {
            // Make an AJAX request to get partner details for the selected equity group.
        $.ajax({
          url: that.URL + `/provisionvalidation?PAYOUT_ID=${PayoutID}&STARTDATE=${valstartdate}`,
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          async: false,
          dataType: "json",
          success: function (data) {
            let output = data.data[0].EGRUP
            sap.m.MessageBox.show(`Equity Group ${output} is associated with this Provision Group`,
              sap.m.MessageBox.Icon.QUESTION,
              "Confirmation",
              [sap.m.MessageBox.Action.OK, sap.m.MessageBox.Action.CANCEL],
              function (oAction) {
                  if (oAction === sap.m.MessageBox.Action.OK) {
                    // Make AJAX call for updating provision details
                    $.ajax({
                      url: that.URL + "/provisionupdate?PAYOUT_ID=" + PayoutID + "&PROVISION_GROUP_ID=" + groupID,
                      type: "PUT",
                      headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                      },
                      contentType: "application/json; charset=utf-8",
                      dataType: "json",
                      data: JSON.stringify(formData),
                      success: function (response) {
                        that.gotofinal = "provisionedit"
                        // Trigger the function to load payout provision group ID after successful update
                        that.onLoadPayoutProvisionGroupID();
                        // Destroy the fragment after saved
            
            that.byId("wbs_provision_group_edit").destroy();
            that.pErrorLogPopover = undefined;
                        // Show success message
                        MessageToast.show("Provision updated successfully");
                        $.ajax({
                          url: that.URL + "/postAuditLogs",
                          type: "POST",
                          headers: {
                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                          },
                          contentType: "application/json; charset=utf-8",
                          dataType: "json",
                          data: JSON.stringify(provisioneditauditlogs),
                          success: function (response) {
                            //  console.log("response", response);
                          },
                          error: function (e) {
                            // console.log("e", e);
                            console.log("e.res", e.responseText);
                          },
                        });
                      },
                      error: function (e) {},
                    });
                  }
                })
              },
              error: function(e){
                console.log("error", e);
              }
            })
          } else{
            $.ajax({
              url: that.URL + "/provisionupdate?PAYOUT_ID=" + PayoutID + "&PROVISION_GROUP_ID=" + groupID,
              type: "PUT",
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
              },
              contentType: "application/json; charset=utf-8",
              dataType: "json",
              data: JSON.stringify(formData),
              success: function (response) {
                that.gotofinal = "provisionedit"
                // Trigger the function to load payout provision group ID after successful update
                that.onLoadPayoutProvisionGroupID();
                // Destroy the fragment after saved
            this.byId("wbs_provision_group_edit").destroy();
            this.pErrorLogPopover = undefined;
                // Show success message
                MessageToast.show("Provision updated successfully");
                $.ajax({
                  url: that.URL + "/postAuditLogs",
                  type: "POST",
                  headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                  },
                  contentType: "application/json; charset=utf-8",
                  dataType: "json",
                  data: JSON.stringify(provisioneditauditlogs),
                  success: function (response) {
                    //  console.log("response", response);
                  },
                  error: function (e) {
                    // console.log("e", e);
                    console.log("e.res", e.responseText);
                  },
                });
              },
              error: function (e) {},
            });
          }
        })
            } 
          } else {
            MessageBox.error(
              "Please enter a value less than or equal to 1.00000000 in the Carried Interest"
            );
          }
        } else {
          MessageBox.error("The begin date cannot be later than the end date.");
        }
      } else {
          // Show warning dialog
sap.m.MessageBox.warning(
  "The Provision Group date has been updated. Please make sure the corresponding Payout Begin date is accurate.",
  {
      title: "Warning",
      onClose: function () {
        if (START_DATE < END_DATE) {
          if (CarriedInterestNum !== "") {
            // Prepare data for the request
            let formData = {
              requestBody: {
                PROVISION_GROUP_ID: PROVISION_GROUP_ID,
                PROVISION_GROUP_DESCRIPTION: PROVISION_GROUP_DESCRIPTION,
                STATUS_CODE: STATUS_CODE,
                CARRIED_INTERST: CarriedInterestNum ? CarriedInterestNum : 0,
                START_DATE: START_DATE,
                END_DATE: END_DATE,
                PROVISION_TYPE: that.byId("wbsid").getValue(),
              },
            };

            let provisioneditauditlogs = [
              {
                CREATED_BY: that.globalModel.userinfoo,
                REQUEST_MODE: "UPDATE",
                DESCRIPTION: `The Description for the Provision ID ${PROVISION_GROUP_ID} associated with the Payout ID ${PayoutID} has been updated`,
                OLD_VALUE: that.description,
                NEW_VALUE: PROVISION_GROUP_DESCRIPTION,
              },
              {
                CREATED_BY: that.globalModel.userinfoo,
                REQUEST_MODE: "UPDATE",
                DESCRIPTION: `The Begin Date for the Provision ID ${PROVISION_GROUP_ID} associated with the Payout ID ${PayoutID} has been updated`,
                OLD_VALUE: that.begindate,
                NEW_VALUE: BEGIN_DATE,
              },

              {
                CREATED_BY: that.globalModel.userinfoo,
                REQUEST_MODE: "UPDATE",
                DESCRIPTION: `The End Date for the Provision ID ${PROVISION_GROUP_ID} associated with the Payout ID ${PayoutID} has been updated`,
                OLD_VALUE: that.alldata.enddate,
                NEW_VALUE: END_DATE,
              },
              {
                CREATED_BY: that.globalModel.userinfoo,
                REQUEST_MODE: "UPDATE",
                DESCRIPTION: `The Status for the Provision ID ${PROVISION_GROUP_ID} associated with the Payout ID ${PayoutID} has been updated`,
                OLD_VALUE: that.alldata.status,
                NEW_VALUE: STATUS_CODE,
              },
            ];

            provisioneditauditlogs = provisioneditauditlogs.filter(
              (log) => log.OLD_VALUE !== log.NEW_VALUE
            );
            if (
              PROVISION_GROUP_DESCRIPTION == "" ||
              STATUS_CODE == "" ||
              START_DATE == "" ||
              END_DATE == ""
            ) {
              MessageBox.warning(sTextRequiredfieldnotempty);
            } else {
              // // Show confirmation dialog
              // sap.m.MessageBox.show(
              //   sTextUpdateConfirm,
              //   sap.m.MessageBox.Icon.QUESTION,
              //   "Confirmation",
              //   [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
              //   function (oAction) {
              //     if (oAction === sap.m.MessageBox.Action.YES) {
              // Show BusyIndicator during the asynchronous operation
          BusyIndicator.show(0);

          // Simulate an asynchronous operation with a timeout
          setTimeout(function () {
            // Hide BusyIndicator after the timeout
            BusyIndicator.hide();
            if (CarriedInterestNum == "0000000000") {
            // Make an AJAX request to get partner details for the selected equity group.
        $.ajax({
          url: that.URL + `/provisionvalidation?PAYOUT_ID=${PayoutID}&STARTDATE=${valstartdate}`,
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          async: false,
          dataType: "json",
          success: function (data) {
            let output = data.data[0].EGRUP
            let jveq = that.ownerdata[0].EQUITY_GROUP_ID;
            
            if(output !== jveq){
              // Perform deletion on YES action
              jQuery.ajax({
                type: "DELETE",
                headers: {
                  auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                },
                contentType: "application/json",
                url:
                  that.URL + `/jvdelete?PAYOUT_ID=${PayoutID}&PROVISION_GROUP_ID=${PROVISION_GROUP_ID}`,
                dataType: "json",
                success: function (data) {
                  // that.onLoadAssignOwners();
                  that.getView().getModel("oModel").refresh();
                  that.enddatedialog = "open"
                },
                error: function (e) {
                  console.log("error", e);
                },
              });
            }
            sap.m.MessageBox.show(`Equity Group ${output} is associated with this Provision Group`,
              sap.m.MessageBox.Icon.QUESTION,
              "Confirmation",
              [sap.m.MessageBox.Action.OK, sap.m.MessageBox.Action.CANCEL],
              function (oAction) {
                  if (oAction === sap.m.MessageBox.Action.OK) {
                    // Make AJAX call for updating provision details
                    $.ajax({
                      url: that.URL + "/provisionupdate?PAYOUT_ID=" + PayoutID + "&PROVISION_GROUP_ID=" + groupID,
                      type: "PUT",
                      headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                      },
                      contentType: "application/json; charset=utf-8",
                      dataType: "json",
                      data: JSON.stringify(formData),
                      success: function (response) {
                        that.gotofinal = "provisionedit"
                        var oTable = that.getView().byId("idProvisionGroupTable");
                        oTable.clearSelection();
                        // Trigger the function to load payout provision group ID after successful update
                        that.onLoadPayoutProvisionGroupID();
                        // Destroy the fragment after saved
            
                        let provstartdate = that.globalModel.payoutviewsummary.bdate;
                                provstartdate = provstartdate.split("/");
                                provstartdate = provstartdate[2] + "/" + provstartdate[0] + "/" + provstartdate[1];
                                if (PROVISION_GROUP_ID > 1 && START_DATE > provstartdate) {
                                  that.enddatedialog = "open"
                                  // Parse the START_DATE of the new provision group
                                  let startDateOfNewGroup = new Date(START_DATE);
      
                                  // Calculate the END_DATE for the second provision group (one day before START_DATE)
                                  let newEndDate = new Date(startDateOfNewGroup);
                                  newEndDate.setDate(newEndDate.getDate() - 1); // Subtract one day
                                  // Format the date to "yyyy-mm-dd"
                                  function formatDate(date) {
                                    let year = date.getFullYear();
                                    let month = String(date.getMonth() + 1).padStart(2, "0"); // Month is 0-based
                                    let day = String(date.getDate()).padStart(2, "0");
                                    return `${year}-${month}-${day}`;
                                  }
      
                                  let formattedEndDate = formatDate(newEndDate);
      
                                  let previousgroupid = PROVISION_GROUP_ID - 1;
                                  let formData = {
                                    requestBody: {
                                      PROVISION_GROUP_ID: previousgroupid,
                                      END_DATE: formattedEndDate
                                    },
                                  };
      
                                  // Make AJAX call for updating provision details
                                  $.ajax({
                                    url: that.URL + "/provisionupdate?PAYOUT_ID=" + PayoutID + "&PROVISION_GROUP_ID=" + previousgroupid,
                                    type: "PUT",
                                    headers: {
                                      auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                                    },
                                    contentType: "application/json; charset=utf-8",
                                    dataType: "json",
                                    data: JSON.stringify(formData),
                                    success: function(response) {
                                      // Trigger the function to load payout provision group ID after successful update
                                      that.onLoadPayoutProvisionGroupID();
                                      
                                    },
                                    error: function(e) {},
                                  });
                                }

            that.byId("wbs_provision_group_edit").destroy();
            that.pErrorLogPopover = undefined;
                        // Show success message
                        MessageToast.show("Provision updated successfully");
                        $.ajax({
                          url: that.URL + "/postAuditLogs",
                          type: "POST",
                          headers: {
                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                          },
                          contentType: "application/json; charset=utf-8",
                          dataType: "json",
                          data: JSON.stringify(provisioneditauditlogs),
                          success: function (response) {
                            //  console.log("response", response);
                          },
                          error: function (e) {
                            // console.log("e", e);
                            console.log("e.res", e.responseText);
                          },
                        });
                      },
                      error: function (e) {},
                    });
                  }
                })
              },
              error: function(e){
                console.log("error", e);
              }
            })
          }else{
            $.ajax({
              url: that.URL + "/provisionupdate?PAYOUT_ID=" + PayoutID + "&PROVISION_GROUP_ID=" + groupID,
              type: "PUT",
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
              },
              contentType: "application/json; charset=utf-8",
              dataType: "json",
              data: JSON.stringify(formData),
              success: function (response) {
                that.gotofinal = "provisionedit"
                // Trigger the function to load payout provision group ID after successful update
                that.onLoadPayoutProvisionGroupID();
                // Destroy the fragment after saved
            
            that.byId("wbs_provision_group_edit").destroy();
            that.pErrorLogPopover = undefined;
                // Show success message
                MessageToast.show("Provision updated successfully");
                $.ajax({
                  url: that.URL + "/postAuditLogs",
                  type: "POST",
                  headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                  },
                  contentType: "application/json; charset=utf-8",
                  dataType: "json",
                  data: JSON.stringify(provisioneditauditlogs),
                  success: function (response) {
                    //  console.log("response", response);
                  },
                  error: function (e) {
                    // console.log("e", e);
                    console.log("e.res", e.responseText);
                  },
                });
              },
              error: function (e) {},
            });
          }
        })
              //     }
              //   }
              // );
            } 
          } else {
            MessageBox.error(
              "Please enter a value less than or equal to 1.00000000 in the Carried Interest"
            );
          }
        } else {
          MessageBox.error("The begin date cannot be later than the end date.");
        }
      },
  }
);

      }
      },

      /**
       * Handles the close action for the provision group edit dialog.
       *
       * @function
       * @private
       */
      onCloseProvisionEdit: function () {
        // Destroy the fragment
        this.byId("wbs_provision_group_edit").destroy();
        this.pErrorLogPopover = undefined;
      },

      /**
       * Handles the action to edit the provision group provisions.
       *
       * @function
       * @private
       */
      onEditProvisionGroupProvision: function () {
        var that = this;
        // Get the resource bundle
        var sTextEditingProvisionnotallowed = that.oResourceBundle.getText(
          "EditingProvisionnotallowed"
        );
        if (that.provisionid) {
          // Check conditions for allowing editing
          if (
            (that.monthlylen == 0 && that.recal == "false") ||
            that.recal == "true" ||
            that.recal == "Egvalidation"
          ) {
            var oView = that.getView();
            // Check if the popover has been loaded
            if (!that.pErrorLogPopover) {
              // Load the popover as a fragment
              that.pErrorLogPopover = Fragment.load({
                id: oView.getId(),
                name: "payoutdev.view.wbs_provision_group_edit",
                controller: that,
              }).then(function (oDialog) {
                that.byId("startdate").setValue(that.begindate);
                that.byId("enddate").setValue(that.enddate);
                // Create JavaScript Date objects for min and max dates
                var oMinDate = new Date(
                  that.globalModel.payoutviewsummary.bdate
                ); // Example: January 1, 2023
                var oMaxDate = new Date(
                  that.globalModel.payoutviewsummary.edate
                ); // Example: December 31, 2024

                // Set minDate and maxDate for the DatePickers
                that.byId("startdate").setMinDate(oMinDate);
                that.byId("startdate").setMaxDate(oMaxDate);
                that.byId("enddate").setMinDate(oMinDate);
                that.byId("enddate").setMaxDate(oMaxDate);
                // Add the loaded popover as a dependent to the view
                oView.addDependent(oDialog);
                return oDialog;
              });
            }

            // Open the popover
            that.pErrorLogPopover.then(function (oDialog) {
              oDialog.open();

              if (that.carriedintrest == 0) {
                that.byId("CarriedInterestedit").setVisible(false);
              } else {
                that.byId("CarriedInterestedit").setVisible(true);
              }
            });
          } else {
            // Shows a warning message if editing provision is not allowed.
            MessageBox.warning(sTextEditingProvisionnotallowed);
          }
        }
        // } else {
        //         MessageBox.warning("Please select the line item which we want to edit")
        //     }
      },

      /**
       * Opens a dialog or popover for adding provision groups.
       *
       * @function
       * @private
       */
      onAddProvisionGroupProvision: function () {
        // Reference to the current execution context
        var that = this;
let bdate = that.globalModel.payoutviewsummary.bdate
let edate = that.globalModel.payoutviewsummary.edate;
if (that.provisiondata.length > 0) {
  let provisiondisplay = that.provisiondata[0].PROVISION_GROUP_ID;
if (provisiondisplay > 1) {
  let provision = provisiondisplay - 1;
 
  let provisiondisplaydate = that.provisiondata[0].START_DATE;

let startDateOfNewGroup = new Date(provisiondisplaydate);

// Calculate the END_DATE for the second provision group (one day before START_DATE)
let newEndDate = new Date(startDateOfNewGroup);
newEndDate.setDate(newEndDate.getDate() - 1); // Subtract one day
// Format the date to "yyyy-mm-dd"
function formatDate(date) {
  let year = date.getFullYear();
  let month = String(date.getMonth() + 1).padStart(2, "0"); // Month is 0-based
  let day = String(date.getDate()).padStart(2, "0");
  return `${month}/${day}/${year}`;
}

let formattedEndDate = formatDate(newEndDate);
// console.log("formattedEndDate", formattedEndDate)
that.globalModel.MaxPenaltyGroupID = 1;
edate = formattedEndDate;
bdate = that.globalModel.payoutviewsummary.bdate;
}}

        // Reference to the view associated with the current controller.
        var oView = that.getView();
        if (!that.pErrorLogPopover) {
          that.pErrorLogPopover = Fragment.load({
            id: oView.getId(),
            name: "payoutdev.view.wbs_provision_group_add",
            controller: that,
          }).then(function (oDialog) {
            that.byId("startdateadd").setValue(bdate);
            that.byId("enddateadd").setValue(edate);
            // Create JavaScript Date objects for min and max dates
            var oMinDate = new Date(bdate); // Example: January 1, 2023
            var oMaxDate = new Date(edate); // Example: December 31, 2024

            // Set minDate and maxDate for the DatePickers
            that.byId("startdateadd").setMinDate(oMinDate);
            that.byId("startdateadd").setMaxDate(oMaxDate);
            that.byId("enddateadd").setMinDate(oMinDate);
            that.byId("enddateadd").setMaxDate(oMaxDate);
            
            oView.addDependent(oDialog);
            return oDialog;
          });
        }
        // Opens the dialog or popover when the fragment is loaded
        that.pErrorLogPopover.then(function (oDialog) {
          oDialog.open();

          if (that.carriedintrest === 0) {
            // that.byId("checkbox").setEditable(false);
            that.byId("checkbox").setVisible(false);
          }
          if (that.globalModel.MaxPenaltyGroupID == 1) {
          that.byId("checkbox").setVisible(true);
          that.byId("CarriedInterest").setVisible(true);
        }
        });

        
      },

      // getMaxPenaltyGroupID: function (PayoutID_Provision) {
      //     var that = this;
      //     that.globalModel = that.getOwnerComponent().getModel("globalModel");
      //     var oModel = new JSONModel(that.globalModel);
      //     oModel.setSizeLimit(500);
      //     that.getView().setModel(oModel, "oModel");

      //     $.ajax({
      //         url: that.URL + "/provisionmaxdisplay/" + PayoutID_Provision,
      //         type: 'GET',
      //         headers: {
      //             auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
      //         },
      //         dataType: "json",
      //         contentType: 'application/json; charset=utf-8',
      //         success: function (data) {
      //             if (data.data.length > 0) {
      //                 that.globalModel.MaxPenaltyGroupID = Number(data.data[0].MAX_GROUPID) + 1;
      //             } else {
      //                 that.globalModel.MaxPenaltyGroupID = 1;
      //             }
      //             that.globalModel.MaxPenaltyGroupID = that.globalModel.MaxPenaltyGroupID
      //             that.getView().getModel("oModel").refresh();
      //         },
      //         error: function (e) {
      //         }
      //     });
      // },

      /**
       * Handles the addition of line items for provision.
       *
       * @function
       * @private
       */
      onAddLineItemProvision: function () {
        var oTableLength = this.byId("idProvisionAssignOwnersTable").getItems()
          .length;
        if (oTableLength === 0 && this.carriedintrest === 0) {
          MessageBox.error("Please save the owners");
        } else {
          if (this.globalModel.ProvisionGroupId) {
      
          this.byId("getacc").setEnabled(true);

          // Reference to the global model containing the cost center data
          var ccenter = this.globalModel.LoadCostCenterViewSummaryList_btp_WBS;
          // Array to store cost center values
          let CostCenter = [];
          ccenter.forEach((element) => {
            let costcenters = element.EXPENSE_COST_CENTER;
            CostCenter.push(costcenters);
          });
          // Comma-separated string of cost center values
          let costcenter = "";
          if (CostCenter.includes(undefined)) {
            costcenter = CostCenter.toString().replace(",", "");
          } else {
            costcenter = CostCenter.toString();
          }

          var hidetBtn = this.byId("override");
          if (!hidetBtn.getVisible()) {
            hidetBtn.setVisible(true);
          }
          var hidetBtn1 = this.byId("idNonSign");
          if (!hidetBtn1.getVisible()) {
            hidetBtn1.setVisible(true);
          }
          var hidetBtn2 = this.byId("idSign");
          if (!hidetBtn2.getVisible()) {
            hidetBtn2.setVisible(true);
          }
          var hidetBtn3 = this.byId("idNonSign1");
          if (!hidetBtn3.getVisible()) {
            hidetBtn3.setVisible(true);
          }
          var hidetBtn4 = this.byId("idSign1");
          if (!hidetBtn4.getVisible()) {
            hidetBtn4.setVisible(true);
          }
          var that = this;
          that.byId("save").setEnabled(true);
          that.getView().getModel("oModel").refresh();

          // Venture ID and company code for provision groups
          var ventureIDProvision = this.byId(
            "idventureProvisionGroup"
          ).getText();
          var companycode = that.byId("idcompanyCodeProvision").getText();

          // Show BusyIndicator during the asynchronous operation
          BusyIndicator.show(0);

          // Simulate an asynchronous operation with a timeout
          setTimeout(function () {
            // Hide BusyIndicator after the timeout
            BusyIndicator.hide();
            // Make an AJAX request to fetch data based on the venture and cost center.
            $.ajax({
              url:
                that.URL +
                "/praWBSelementhierarchy?Vname=" +
                ventureIDProvision +
                "&Cost=" +
                CostCenter +
                "&compcode=" +
                companycode,
              // Type of request (GET in this case)
              type: "GET",
              // Request headers
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
              },
              // Expected data type of the response
              dataType: "json",
              async: false,
              // Content type of the request
              contentType: "application/json",
              // Success callback function to handle a successful response
              success: async function (data) {
                that.increment = 0;
                that.tempfilterkey = "";
                that.tempInc = 0;
                let tempmaxnumber = [];
                let index = 0;
                const addKeyIfParentIsArray = (obj, index, tempwbs) => {
                  // if (obj['WBSElementHierarchyLevel'] == 1){
                  //     obj["arrowdown"] = true;
                  // }
                  // let  = 0

                  if (Array.isArray(obj)) {
                    obj["index"] = index;
                    obj.forEach((item) => {
                      if (item.PARENT.length != 0) {
                        if ("PARENT" in item) {
                          item["arrowdown"] = true;
                          obj["index"] = -4;
                        } else {
                          item["arrowdown"] = false;
                          obj["index"] = -1;
                        }
                        // item["arrowdown"] = true;
                      } else {
                        item["arrowdown"] = false;
                        obj["index"] = -2;
                      }
                      addKeyIfParentIsArray(item);
                      // obj['NEW_KEY1'] = 'NEW_VALUE1';
                    });
                  } else if (typeof obj === "object" && obj !== null) {
                    if (obj["WBSElementHierarchyLevel"]) {
                      // obj["index"] = -3
                      tempmaxnumber.push(obj["WBSElementHierarchyLevel"]);
                    }
                    Object.values(obj).forEach((value) => {
                      addKeyIfParentIsArray(value);
                      // obj["arrowdown"] = false;
                      // obj['NEW_KEY2'] = 'NEW_VALUE2';
                    });
                  }
                  index++;
                };
                let newIndex = 0;
                data["PARENT"].forEach((obj) => {
                  obj["new_index"] = newIndex;
                  let tempIndex = 0;
                  const addKeyIfParentIsArray = (obj) => {
                    // if (obj['WBSElementHierarchyLevel'] == 1){
                    //     obj["arrowdown"] = true;
                    // }
                    // let  = 0

                    if (Array.isArray(obj)) {
                      // obj["index"] = index;
                      obj.forEach((item) => {
                        if (item.PARENT.length != 0) {
                          if ("PARENT" in item) {
                            item["arrowdown"] = true;
                            item["index"] = tempIndex++;
                          } else {
                            item["arrowdown"] = false;
                            // obj["index"] = -11
                          }
                        } else {
                          item["arrowdown"] = false;
                          // obj["index"] = -21
                        }
                        addKeyIfParentIsArray(item);
                        // obj['NEW_KEY1'] = 'NEW_VALUE1';
                      });
                    } else if (typeof obj === "object" && obj !== null) {
                      if (obj["WBSElementHierarchyLevel"]) {
                        // obj["index"] = -3
                        tempmaxnumber.push(obj["WBSElementHierarchyLevel"]);
                      }
                      Object.values(obj).forEach((value) => {
                        addKeyIfParentIsArray(value);
                        // obj["arrowdown"] = false;
                        // obj['NEW_KEY2'] = 'NEW_VALUE2';
                      });
                    }
                    // tempIndex++
                  };

                  addKeyIfParentIsArray(obj);
                  newIndex++;
                  tempIndex = 0;
                });
                let maxNumber = [...new Set(tempmaxnumber)];
                that.WBSElementHierarchyLevel = Math.max(...maxNumber);
                that.globalModel.GLDisplay = [];
                // Handling the successful response data
                for (let i = 0; i < data["PARENT"].length; i++) {
                  let treetable = data["PARENT"][i];
                  // treetable["arrowdown"] = true;
                  // for (let j = 0; j < treetable.length; j++) {
                  // if(j == 0) {
                  //     treetable[j]["arrowdown"] = true
                  // } else {
                  // treetable[j]["arrowdown"] = false
                  // }
                  that.globalModel.GLDisplay.push(treetable);
                  //}
                }
                // Add tempindex to JSON

                // that.globalModel.loadprovision1 = that.globalModel.GLDisplay;

                function assignTempIndex(obj, prefix) {
                  obj.newIndex = prefix;
          
                  if (Array.isArray(obj.PARENT)) {
                      obj.PARENT.forEach((child, index) => {
                          assignTempIndex(child, `${prefix},${index}`);
                      });
                  }
                  return obj;
                }
                let tempIndexAdd = []
                for (let i = 0; i < that.globalModel.GLDisplay.length; i++) {
                  // Start with the root object and assign tempindex
                  let tempIndex = assignTempIndex(that.globalModel.GLDisplay[i], i);

                  tempIndexAdd.push(tempIndex)
                }
                
                that.globalModel.GLDisplay = tempIndexAdd
                that.globalModel.loadprovision1 = that.globalModel.GLDisplay;
                that.oWbsProvisionDataInitial = JSON.parse(
                  JSON.stringify(that.globalModel.loadprovision1)
                );
                // that.byId("signper").setEnabled(true);
                that.byId("nonsignper").setEnabled(true);
                that.byId("exemptt").setEnabled(true);
                that.byId("clear").setEnabled(true);
                that.byId("pulldown").setVisible(true);
                that.getView().getModel("oModel").refresh();
                that.onChecked();
              },
              // Error callback function to handle an unsuccessful response
              error: function (e) {},
            });
          });
        
      } else {
           MessageBox.warning("Please select the provision group line item") 
      }}
      },

      onpresssign: function (oEvent) {
        let that = this;
        let data = that.globalModel.loadprovision1;
        let filterkey = oEvent.getSource().oParent.getCells()[0].getText();
        let sign = oEvent.getSource().oParent.getCells()[3].getValue();
        let nonsign = oEvent.getSource().oParent.getCells()[4].getValue();
        let level = oEvent.getSource().oParent.getCells()[7].getText();
        // let parentindex = oEvent.getSource().oParent.getCells()[8].getText();
        let newindex = oEvent.getSource().oParent.getCells()[8].getText();        
        let data1;

        // if (data[parentindex].WBSElement == filterkey) {
        //     console.log("data", data[parentindex].PARENT_INDEX);
        // }

        // let tempParent = "";
        if (level == 1) {
          data1 = data.filter((x) => x.WBSElement == filterkey);
        } else {
          // for (let i = 0; i < level - 1; i++) {
          //   tempParent += `[${parentindex}]['PARENT']`;
          // }
          // data1 = data;
          // eval("data" + tempParent);
          // tempParent += `${[parentindex]['PARENT']}${tempParent}`
          // console.log('tempParent', tempParent);
          // console.log('eval', eval("data" + tempParent));

          let tempQueryData = newindex.split(",");
          let tempQuery = "";
          for (let i = 0; i < tempQueryData.length - 1; i++) {
            tempQuery += `[${tempQueryData[i]}]['PARENT']`;
          }

          data1 = eval("data" + tempQuery).filter(
            (x) => x.WBSElement == filterkey
          );
        }

        // if(that.tempInc == 0) {
        //     console.log('if');
        //     data1 = data.filter((x) => x.WBSElement == filterkey)
        //     // console.log("data1", data1);
        // } else if (that.tempInc == 1) {
        //     console.log('else if 1', data[0]['PARENT']);
        //     data1 = data[0]['PARENT'].filter((x) => x.WBSElement == filterkey)
        //     // console.log("data", data[0]['PARENT']);
        // } else if (that.tempInc == 2) {
        //     console.log('else if 2', data[0]['PARENT']);
        //     data1 = data[0]['PARENT'].filter((x) => x.WBSElement == filterkey)
        //     // console.log("data", data[0]['PARENT']);
        // } else if (that.tempInc == 3) {
        //     console.log('else if 2', data[0]['PARENT'][0]['PARENT']);
        //     data1 = data[0]['PARENT'][0]['PARENT'].filter((x) => x.WBSElement == filterkey)
        //     // console.log("data", data[0]['PARENT']);
        // }

        const addKeyIfParentIsArray = (obj) => {
          if (Array.isArray(obj)) {
            obj.forEach((item) => {
              addKeyIfParentIsArray(item);
              // obj['NEW_KEY1'] = 'NEW_VALUE1';
            });
          } else if (typeof obj === "object" && obj !== null) {
            obj["PAYOUT_ID"] = that.byId("idpayoutProvisionGroup").getText();
            obj["PROVISION_GROUP_ID"] = that.globalModel.ProvisionGroupId;
            obj["SIGNATORY_PERCENTAGE"] = sign;
            obj["NON_SIGNATORY_PERCENTAGE"] = nonsign;
            obj["EXEMPT"] = false;
            delete obj["JointVentureCostRecoveryCode"];
            delete obj["JointVentureEquityType"];
            delete obj["WBSElementObject"];
            delete obj["JntVntrProjectType"];
            delete obj["JntIntrstBillgClass"];
            delete obj["JntIntrstBillgSubClass"];
            Object.values(obj).forEach((value) => {
              addKeyIfParentIsArray(value);
              // obj['NEW_KEY2'] = 'NEW_VALUE2';
            });
          }
        };

        data1.forEach((obj) => {
          addKeyIfParentIsArray(obj);
        });

        that.getView().getModel("oModel").refresh();
        that.tempInc++;
      },

      onpresssignEdit: function (oEvent) {
        let that = this;
        let data = that.globalModel.loadprovisionedit;
        let filterkey = oEvent.getSource().oParent.getCells()[0].getText();
        let sign = oEvent.getSource().oParent.getCells()[3].getValue();
        let nonsign = oEvent.getSource().oParent.getCells()[4].getValue();
        let level = oEvent.getSource().oParent.getCells()[7].getText();
        // let parentindex = oEvent.getSource().oParent.getCells()[8].getText();
        let newindex = oEvent.getSource().oParent.getCells()[8].getText();        
        let data1;

        // if (data[parentindex].WBSElement == filterkey) {
        //     console.log("data", data[parentindex].PARENT_INDEX);
        // }

        // let tempParent = "";
        if (level == 1) {
          data1 = data.filter((x) => x.WBSElement == filterkey);
        } else {
          // for (let i = 0; i < level - 1; i++) {
          //   tempParent += `[${parentindex}]['PARENT']`;
          // }
          // data1 = data;
          // eval("data" + tempParent);
          // tempParent += `${[parentindex]['PARENT']}${tempParent}`
          // console.log('tempParent', tempParent);
          // console.log('eval', eval("data" + tempParent));

          let tempQueryData = newindex.split(",");
          let tempQuery = "";
          for (let i = 0; i < tempQueryData.length - 1; i++) {
            tempQuery += `[${tempQueryData[i]}]['PARENT']`;
          }

          data1 = eval("data" + tempQuery).filter(
            (x) => x.WBSElement == filterkey
          );
        }

        // if(that.tempInc == 0) {
        //     console.log('if');
        //     data1 = data.filter((x) => x.WBSElement == filterkey)
        //     // console.log("data1", data1);
        // } else if (that.tempInc == 1) {
        //     console.log('else if 1', data[0]['PARENT']);
        //     data1 = data[0]['PARENT'].filter((x) => x.WBSElement == filterkey)
        //     // console.log("data", data[0]['PARENT']);
        // } else if (that.tempInc == 2) {
        //     console.log('else if 2', data[0]['PARENT']);
        //     data1 = data[0]['PARENT'].filter((x) => x.WBSElement == filterkey)
        //     // console.log("data", data[0]['PARENT']);
        // } else if (that.tempInc == 3) {
        //     console.log('else if 2', data[0]['PARENT'][0]['PARENT']);
        //     data1 = data[0]['PARENT'][0]['PARENT'].filter((x) => x.WBSElement == filterkey)
        //     // console.log("data", data[0]['PARENT']);
        // }

        const addKeyIfParentIsArray = (obj) => {
          if (Array.isArray(obj)) {
            obj.forEach((item) => {
              addKeyIfParentIsArray(item);
              // obj['NEW_KEY1'] = 'NEW_VALUE1';
            });
          } else if (typeof obj === "object" && obj !== null) {
            obj["PAYOUT_ID"] = that.byId("idpayoutProvisionGroup").getText();
            obj["PROVISION_GROUP_ID"] = that.globalModel.ProvisionGroupId;
            obj["SIGNATORY_PERCENTAGE"] = sign;
            obj["NON_SIGNATORY_PERCENTAGE"] = nonsign;
            obj["EXEMPT"] = false;
            delete obj["JointVentureCostRecoveryCode"];
            delete obj["JointVentureEquityType"];
            delete obj["WBSElementObject"];
            delete obj["JntVntrProjectType"];
            delete obj["JntIntrstBillgClass"];
            delete obj["JntIntrstBillgSubClass"];
            Object.values(obj).forEach((value) => {
              addKeyIfParentIsArray(value);
              // obj['NEW_KEY2'] = 'NEW_VALUE2';
            });
          }
        };

        data1.forEach((obj) => {
          addKeyIfParentIsArray(obj);
        });

        that.getView().getModel("oModel").refresh();
        that.tempInc++;
      },

      onExpand: function () {
        // Get a reference to the TreeTable control named "TreeTableBasic"
        var oTreeTable = this.byId("idProvisionGLTable");

        // Expand all nodes in the TreeTable
        oTreeTable.expandToLevel(this.WBSElementHierarchyLevel);
      },

      /**
       * This function collapses all nodes in the TreeTable.
       *
       * @function
       * @private
       */
      onCollapseAll: function () {
        // Get a reference to the TreeTable control named "TreeTableBasic"
        var oTreeTable = this.byId("idProvisionGLTable");

        // Collapse all nodes in the TreeTable
        oTreeTable.collapseAll();
      },

      onExpandedit: function () {
        // Get a reference to the TreeTable control named "TreeTableBasic"
        var oTreeTable = this.byId("idwbsprovisiontableedit");

        // Expand all nodes in the TreeTable
        oTreeTable.expandToLevel(this.WBSElementHierarchyLevel);
      },

      /**
       * This function collapses all nodes in the TreeTable.
       *
       * @function
       * @private
       */
      onCollapseAlledit: function () {
        // Get a reference to the TreeTable control named "TreeTableBasic"
        var oTreeTable = this.byId("idwbsprovisiontableedit");

        // Collapse all nodes in the TreeTable
        oTreeTable.collapseAll();
      },

      /**
       * Handles the saving of provision group details.
       *
       * @function
       * @private
       */
      onSaveProvisionGroupID: function() {
        // Reference to the current execution context.
        var that = this;
      
        // Get resource bundle texts.
        var sTextRequiredfieldnotempty = that.oResourceBundle.getText("Requiredfieldnotempty");
        var sTextProvisioncreated = that.oResourceBundle.getText("Provisioncreated");
        // Retrieve input values from the UI.
        var PAYOUT_ID = that.byId("txtPayoutID_Provision").getValue();
        var VENTURE = that.byId("txtVentureID_Provision").getValue();
        var PROVISION_GROUP_ID = that.byId("txtProvisionGroupID").getValue();
        var PROVISION_GROUP_DESCRIPTION = that.byId("txtProvisionGroupDesc").getValue();
      
        // Check if mydata exists in the PROVISION_GROUP_ID of any object in the inp array
        let exists = that.provisiondata.some(item => item.PROVISION_GROUP_ID == PROVISION_GROUP_ID);
      
        if (exists) {
          MessageBox.error("A Provision Group with this ID already exists. Please choose a unique ID before saving");
        } else {
          var selected = that.byId("checkbox").getSelected();
          if (selected === true) {
            const maxLength = 10;
            var CarriedInterest = that.byId("CarriedInterest").getValue(); // Convert to string and trim whitespace
            if (CarriedInterest.length > maxLength) {
              CarriedInterest = CarriedInterest.slice(0, maxLength); // Trim to maxLength characters
            } else {
              CarriedInterest = CarriedInterest.padEnd(maxLength, "0"); // Pad with '0's if shorter than maxLength
            }
            if (CarriedInterest == 1000000000) {
              // Convert CarriedInterest to a numerical value
              var CarriedInterestNum = (CarriedInterest / 1000000000).toFixed(8);
            } else if (CarriedInterest < 100000000) {
              var CarriedInterestNum = CarriedInterest;
            } else if (CarriedInterest > 100000000) {
              //MessageBox.error("Please enter a value less than or equal to 1.00000000 in the Carried Interest")
              var CarriedInterestNum = "";
            }
          } else {
            var CarriedInterestNum = "0";
          }
      
          if (CarriedInterestNum !== "") {
            var STATUS_CODE = that.byId("payoutstatus").getSelectedKey();
            var START_DATE1 = that.byId("startdateadd").getValue();
            var END_DATE1 = that.byId("enddateadd").getValue();
            // Format date values.
            var dataArray = START_DATE1.split("/");
            var START_DATE = dataArray[2] + "/" + dataArray[0] + "/" + dataArray[1];
            let valstartdate = dataArray[2] + dataArray[0];
            var dataArray = END_DATE1.split("/");
            var END_DATE = dataArray[2] + "/" + dataArray[0] + "/" + dataArray[1];
            let inpdata = ""
            // Prepare data object for the POST request.
            inpdata = {
              PAYOUT_ID: PAYOUT_ID,
              EXPENSE_VENTURE: VENTURE,
              PROVISION_GROUP_ID: PROVISION_GROUP_ID,
              PROVISION_GROUP_DESCRIPTION: PROVISION_GROUP_DESCRIPTION,
              CARRIED_INTERST: CarriedInterestNum,
              STATUS_CODE: STATUS_CODE,
              START_DATE: START_DATE,
              END_DATE: END_DATE,
              PROVISION_TYPE: "WBS",
            };
      
            let provisionaddauditlogs = [{
              CREATED_BY: that.globalModel.userinfoo,
              REQUEST_MODE: "NEW",
              DESCRIPTION: `Provision Group ID ${PROVISION_GROUP_ID} has been successfully created for Payout ID ${PAYOUT_ID}`,
              OLD_VALUE: "N/A",
              NEW_VALUE: PROVISION_GROUP_ID,
            }, ];
            // Check for required fields before making the POST request.
            if (PROVISION_GROUP_DESCRIPTION == "" || STATUS_CODE == "" || START_DATE == "" || END_DATE == "") {
              MessageBox.warning(sTextRequiredfieldnotempty);
            } else {
              // Show BusyIndicator during the asynchronous operation
              BusyIndicator.show(0);
      
              // Simulate an asynchronous operation with a timeout
              setTimeout(function() {
                // Hide BusyIndicator after the timeout
                BusyIndicator.hide();
                if (CarriedInterestNum == "0") {
                  // Make an AJAX request to get partner details for the selected equity group.
                  $.ajax({
                    url: that.URL + `/provisionvalidation?PAYOUT_ID=${PAYOUT_ID}&STARTDATE=${valstartdate}`,
                    type: "GET",
                    headers: {
                      auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                    },
                    async: false,
                    dataType: "json",
                    success: function(data) {
                      if (data.data.length != 0) {
                      let output = data.data[0].EGRUP;
                      sap.m.MessageBox.show(`Equity Group ${output} is associated with this Provision Group.`,
                        sap.m.MessageBox.Icon.QUESTION,
                        "Confirmation",
                        [sap.m.MessageBox.Action.OK, sap.m.MessageBox.Action.CANCEL],
                        function(oAction) {
                          if (oAction === sap.m.MessageBox.Action.OK) {
                            
                            if (that.globalModel.provisionstate == "NO_CI_LESS3" || that.globalModel.provisionstate == "NO_CI_LESS") {
                      
                            if(that.provisiondata[0].PROVISION_GROUP_ID == 1){
                              let result = that.provisiondata.find(item => item.START_DATE > END_DATE);
                            if (result) {

                                jQuery.ajax({
                                  type: "GET",
                                  headers: {
                                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                                  },
                                  contentType: "application/json",
                                  url: that.URL + `/tempproc?PAYOUT_ID=${PAYOUT_ID}`,
                                  dataType: "json",
                                  success: function (data) {
                                    console.log("data", data);
                                    
                                    // Prepare data object for the POST request.
            inpdata = {
              PAYOUT_ID: PAYOUT_ID,
              EXPENSE_VENTURE: VENTURE,
              PROVISION_GROUP_ID: result.PROVISION_GROUP_ID,
              PROVISION_GROUP_DESCRIPTION: PROVISION_GROUP_DESCRIPTION,
              CARRIED_INTERST: CarriedInterestNum,
              STATUS_CODE: STATUS_CODE,
              START_DATE: START_DATE,
              END_DATE: END_DATE,
              PROVISION_TYPE: "WBS",
            };

            // Make the POST request to save provision group details.
            $.ajax({
              url: that.URL + `/provisionadd?CREATED_BY=${that.globalModel.userinfoo}`,
              type: "POST",
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
              },
              data: inpdata,
              contentType: "application/x-www-form-urlencoded",
              success: function(data) {
                that.gotofinal = "provisionadd";
                // Refresh data and show success message.
                that.onLoadPayoutProvisionGroupID();
                that.getView().getModel("oModel").refresh(true);
                MessageToast.show(sTextProvisioncreated);
                let provstartdate = that.globalModel.payoutviewsummary.bdate;
                provstartdate = provstartdate.split("/");
                provstartdate = provstartdate[2] + "/" + provstartdate[0] + "/" + provstartdate[1];
                if (PROVISION_GROUP_ID > 1 && START_DATE > provstartdate) {
                  that.enddatedialog = "open"
                  // Parse the START_DATE of the new provision group
                  let startDateOfNewGroup = new Date(START_DATE);

                  // Calculate the END_DATE for the second provision group (one day before START_DATE)
                  let newEndDate = new Date(startDateOfNewGroup);
                  newEndDate.setDate(newEndDate.getDate() - 1); // Subtract one day
                  // Format the date to "yyyy-mm-dd"
                  function formatDate(date) {
                    let year = date.getFullYear();
                    let month = String(date.getMonth() + 1).padStart(2, "0"); // Month is 0-based
                    let day = String(date.getDate()).padStart(2, "0");
                    return `${year}-${month}-${day}`;
                  }

                  let formattedEndDate = formatDate(newEndDate);

                  let previousgroupid = PROVISION_GROUP_ID - 1;
                  let formData = {
                    requestBody: {
                      PROVISION_GROUP_ID: previousgroupid,
                      END_DATE: formattedEndDate
                    },
                  };

                  // Make AJAX call for updating provision details
                  $.ajax({
                    url: that.URL + "/provisionupdate?PAYOUT_ID=" + PAYOUT_ID + "&PROVISION_GROUP_ID=" + previousgroupid,
                    type: "PUT",
                    headers: {
                      auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                    },
                    contentType: "application/json; charset=utf-8",
                    dataType: "json",
                    data: JSON.stringify(formData),
                    success: function(response) {
                      // Trigger the function to load payout provision group ID after successful update
                      that.onLoadPayoutProvisionGroupID();
                      // Show success message
                      MessageToast.show("Provision added successfully");
                      $.ajax({
                        url: that.URL + "/postAuditLogs",
                        type: "POST",
                        headers: {
                          auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                        },
                        contentType: "application/json; charset=utf-8",
                        dataType: "json",
                        data: JSON.stringify(provisionaddauditlogs),
                        success: function(response) {
                          //  console.log("response", response);
                        },
                        error: function(e) {
                          // console.log("e", e);
                          console.log("e.res", e.responseText);
                        },
                      });
                    },
                    error: function(e) {},
                  });
                }
                $.ajax({
                  url: that.URL + "/postAuditLogs",
                  type: "POST",
                  headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                  },
                  contentType: "application/json; charset=utf-8",
                  dataType: "json",
                  data: JSON.stringify(provisionaddauditlogs),
                  success: function(response) {
                    //  console.log("response", response);
                  },
                  error: function(e) {
                    // console.log("e", e);
                    console.log("e.res", e.responseText);
                  },
                });
                // Destroy the popover and reset the reference.
                that.byId("wbs_provision_group_add").destroy();
                that.pErrorLogPopover = undefined;
              },
              error: function(e) {
                MessageBox.error(e.responseText);
              },
            });
                                  },
                                  error: function (e) {
                                    console.log("error", e);
                                    
                                  },
                                });
                                
                            } else {
                                console.log("No matching START_DATE found.");
                            }
                            } else {
                              // Make the POST request to save provision group details.
                            $.ajax({
                              url: that.URL + `/provisionadd?CREATED_BY=${that.globalModel.userinfoo}`,
                              type: "POST",
                              headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                              },
                              data: inpdata,
                              contentType: "application/x-www-form-urlencoded",
                              success: function(data) {
                                that.gotofinal = "provisionadd";
                                // Refresh data and show success message.
                                that.onLoadPayoutProvisionGroupID();
                                that.getView().getModel("oModel").refresh(true);
                                MessageToast.show(sTextProvisioncreated);
                                let provstartdate = that.globalModel.payoutviewsummary.bdate;
                                provstartdate = provstartdate.split("/");
                                provstartdate = provstartdate[2] + "/" + provstartdate[0] + "/" + provstartdate[1];
                                if (PROVISION_GROUP_ID > 1 && START_DATE > provstartdate) {
                                  that.enddatedialog = "open"
                                  // Parse the START_DATE of the new provision group
                                  let startDateOfNewGroup = new Date(START_DATE);
      
                                  // Calculate the END_DATE for the second provision group (one day before START_DATE)
                                  let newEndDate = new Date(startDateOfNewGroup);
                                  newEndDate.setDate(newEndDate.getDate() - 1); // Subtract one day
                                  // Format the date to "yyyy-mm-dd"
                                  function formatDate(date) {
                                    let year = date.getFullYear();
                                    let month = String(date.getMonth() + 1).padStart(2, "0"); // Month is 0-based
                                    let day = String(date.getDate()).padStart(2, "0");
                                    return `${year}-${month}-${day}`;
                                  }
      
                                  let formattedEndDate = formatDate(newEndDate);
      
                                  let previousgroupid = PROVISION_GROUP_ID - 1;
                                  let formData = {
                                    requestBody: {
                                      PROVISION_GROUP_ID: previousgroupid,
                                      END_DATE: formattedEndDate
                                    },
                                  };
      
                                  // Make AJAX call for updating provision details
                                  $.ajax({
                                    url: that.URL + "/provisionupdate?PAYOUT_ID=" + PAYOUT_ID + "&PROVISION_GROUP_ID=" + previousgroupid,
                                    type: "PUT",
                                    headers: {
                                      auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                                    },
                                    contentType: "application/json; charset=utf-8",
                                    dataType: "json",
                                    data: JSON.stringify(formData),
                                    success: function(response) {
                                      // Trigger the function to load payout provision group ID after successful update
                                      that.onLoadPayoutProvisionGroupID();
                                      // Show success message
                                      MessageToast.show("Provision added successfully");
                                      $.ajax({
                                        url: that.URL + "/postAuditLogs",
                                        type: "POST",
                                        headers: {
                                          auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                                        },
                                        contentType: "application/json; charset=utf-8",
                                        dataType: "json",
                                        data: JSON.stringify(provisionaddauditlogs),
                                        success: function(response) {
                                          //  console.log("response", response);
                                        },
                                        error: function(e) {
                                          // console.log("e", e);
                                          console.log("e.res", e.responseText);
                                        },
                                      });
                                    },
                                    error: function(e) {},
                                  });
                                }
                                $.ajax({
                                  url: that.URL + "/postAuditLogs",
                                  type: "POST",
                                  headers: {
                                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                                  },
                                  contentType: "application/json; charset=utf-8",
                                  dataType: "json",
                                  data: JSON.stringify(provisionaddauditlogs),
                                  success: function(response) {
                                    //  console.log("response", response);
                                  },
                                  error: function(e) {
                                    // console.log("e", e);
                                    console.log("e.res", e.responseText);
                                  },
                                });
                                // Destroy the popover and reset the reference.
                                that.byId("wbs_provision_group_add").destroy();
                                that.pErrorLogPopover = undefined;
                              },
                              error: function(e) {
                                MessageBox.error(e.responseText);
                              },
                            });
                            }
                          } else {
                          console.log("inpdata", inpdata);
                          
                            // Make the POST request to save provision group details.
                            $.ajax({
                              url: that.URL + `/provisionadd?CREATED_BY=${that.globalModel.userinfoo}`,
                              type: "POST",
                              headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                              },
                              data: inpdata,
                              contentType: "application/x-www-form-urlencoded",
                              success: function(data) {
                                that.gotofinal = "provisionadd";
                                // Refresh data and show success message.
                                that.onLoadPayoutProvisionGroupID();
                                that.getView().getModel("oModel").refresh(true);
                                MessageToast.show(sTextProvisioncreated);
                                let provstartdate = that.globalModel.payoutviewsummary.bdate;
                                provstartdate = provstartdate.split("/");
                                provstartdate = provstartdate[2] + "/" + provstartdate[0] + "/" + provstartdate[1];
                                if (PROVISION_GROUP_ID > 1 && START_DATE > provstartdate) {
                                  that.enddatedialog = "open"
                                  // Parse the START_DATE of the new provision group
                                  let startDateOfNewGroup = new Date(START_DATE);
      
                                  // Calculate the END_DATE for the second provision group (one day before START_DATE)
                                  let newEndDate = new Date(startDateOfNewGroup);
                                  newEndDate.setDate(newEndDate.getDate() - 1); // Subtract one day
                                  // Format the date to "yyyy-mm-dd"
                                  function formatDate(date) {
                                    let year = date.getFullYear();
                                    let month = String(date.getMonth() + 1).padStart(2, "0"); // Month is 0-based
                                    let day = String(date.getDate()).padStart(2, "0");
                                    return `${year}-${month}-${day}`;
                                  }
      
                                  let formattedEndDate = formatDate(newEndDate);
      
                                  let previousgroupid = PROVISION_GROUP_ID - 1;
                                  let formData = {
                                    requestBody: {
                                      PROVISION_GROUP_ID: previousgroupid,
                                      END_DATE: formattedEndDate
                                    },
                                  };
      
                                  // Make AJAX call for updating provision details
                                  $.ajax({
                                    url: that.URL + "/provisionupdate?PAYOUT_ID=" + PAYOUT_ID + "&PROVISION_GROUP_ID=" + previousgroupid,
                                    type: "PUT",
                                    headers: {
                                      auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                                    },
                                    contentType: "application/json; charset=utf-8",
                                    dataType: "json",
                                    data: JSON.stringify(formData),
                                    success: function(response) {
                                      // Trigger the function to load payout provision group ID after successful update
                                      that.onLoadPayoutProvisionGroupID();
                                      // Show success message
                                      MessageToast.show("Provision added successfully");
                                      $.ajax({
                                        url: that.URL + "/postAuditLogs",
                                        type: "POST",
                                        headers: {
                                          auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                                        },
                                        contentType: "application/json; charset=utf-8",
                                        dataType: "json",
                                        data: JSON.stringify(provisionaddauditlogs),
                                        success: function(response) {
                                          //  console.log("response", response);
                                        },
                                        error: function(e) {
                                          // console.log("e", e);
                                          console.log("e.res", e.responseText);
                                        },
                                      });
                                    },
                                    error: function(e) {},
                                  });
                                }
                                $.ajax({
                                  url: that.URL + "/postAuditLogs",
                                  type: "POST",
                                  headers: {
                                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                                  },
                                  contentType: "application/json; charset=utf-8",
                                  dataType: "json",
                                  data: JSON.stringify(provisionaddauditlogs),
                                  success: function(response) {
                                    //  console.log("response", response);
                                  },
                                  error: function(e) {
                                    // console.log("e", e);
                                    console.log("e.res", e.responseText);
                                  },
                                });
                                // Destroy the popover and reset the reference.
                                that.byId("wbs_provision_group_add").destroy();
                                that.pErrorLogPopover = undefined;
                              },
                              error: function(e) {
                                MessageBox.error(e.responseText);
                              },
                            });
                          }}
                          // if (oAction === sap.m.MessageBox.Action.CANCEL) {
                          //   // Destroy the popover and reset the reference.
                          //   that.byId("wbs_provision_group_add").destroy();
                          //   that.pErrorLogPopover = undefined;
                          // }
                        });
                      } else {
                        MessageBox.error("There is no equity group for this Begin date.")
                      }
                    },
                    error: function(e) {
                      console.log("error", e);
      
                    },
                  });
                } else {
                  $.ajax({
                    url: that.URL + `/provisionadd?CREATED_BY=${that.globalModel.userinfoo}`,
                    type: "POST",
                    headers: {
                      auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                    },
                    data: inpdata,
                    contentType: "application/x-www-form-urlencoded",
                    success: function(data) {
                      that.gotofinal = "provisionadd";
                      // Refresh data and show success message.
                      that.onLoadPayoutProvisionGroupID();
                      that.getView().getModel("oModel").refresh(true);
                      MessageToast.show(sTextProvisioncreated);
                      
                        $.ajax({
                          url: that.URL + "/postAuditLogs",
                          type: "POST",
                          headers: {
                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                          },
                          contentType: "application/json; charset=utf-8",
                          dataType: "json",
                          data: JSON.stringify(provisionaddauditlogs),
                          success: function(response) {
                            //  console.log("response", response);
                          },
                          error: function(e) {
                            // console.log("e", e);
                            console.log("e.res", e.responseText);
                          },
                        });
                      // Destroy the popover and reset the reference.
                      that.byId("wbs_provision_group_add").destroy();
                      that.pErrorLogPopover = undefined;
                    },
                    error: function(e) {
                      MessageBox.error(e.responseText)
                    },
                  });
                }
              });
            }
          } else {
            MessageBox.error("Please enter a value less than or equal to 1.00000000 in the Carried Interest");
          }
        }
      },

      /**
       * Handles the loading of provision group data based on payout ID.
       *
       * @function
       * @private
       */

      onLoadPayoutProvisionGroupID: function () {
        // Reference to the current execution context.
        var that = this;
        
        // Get resource bundle texts.
        var sTextACT = that.oResourceBundle.getText("ACT");
        var sTextActive = that.oResourceBundle.getText("Active");
        var sTextINACT = that.oResourceBundle.getText("INACT");
        var sTextInactive = that.oResourceBundle.getText("Inactive");
        var sTextPEND = that.oResourceBundle.getText("PEND");
        var sTextPendingReview = that.oResourceBundle.getText("PendingReview");
        var sTextPO = that.oResourceBundle.getText("PO");
        var sTextPaidOut = that.oResourceBundle.getText("PaidOut");
        // Get the payout ID from the UI.
        var payoutId = that.byId("idpayoutProvisionGroup").getText();

        // Make an AJAX GET request to retrieve provision group data.
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url: that.URL + `/provisiondisplay?PAYOUT_ID=${payoutId}`,
          dataType: "json",
          success: function (data) {
            // Check if there is no provision group data.
            if (data.data.length == 0) {
              // Set initial values if no data is found.
              that.globalModel.MaxPenaltyGroupID = 1;
              that.globalModel.ProvisionGroupId = null;
              // that.byId("editbutton").setEnabled(false);
              // that.byId("onpressprovisiondelete").setEnabled(false);
              that.byId("onpressprovisionadd").setEnabled(true);
              that.byId("getPartners").setEnabled(false);
              that.byId("getacc").setEnabled(false);
              // Reset a model for owners.
              that.globalModel.loadprovision1 = [];
              that.oWbsProvisionDataInitial = [];

              var LoadOwners = [];
              var oModelglAssignOwnerData = new JSONModel(LoadOwners);
              that
                .getView()
                .setModel(oModelglAssignOwnerData, "oModelglAssignOwnerData");

              that.byId("noteowner").setVisible(false);
            } else {
              // Set values if provision group data is found.
              that.globalModel.ProvisionGroupId = data.data[0].PROVISION_GROUP_ID;
              //  that.byId("editbutton").setEnabled(true);
              // that.byId("onpressprovisiondelete").setEnabled(true);
              //that.byId("getPartners").setEnabled(true);
              that.byId("getacc").setEnabled(true);

              // Find the highest PROVISION_GROUP_ID in the data.
              let highest = data.data.reduce((max, shot) => {
                return shot.PROVISION_GROUP_ID >= max.PROVISION_GROUP_ID
                  ? shot
                  : max;
              });

              // Calculate the next available PROVISION_GROUP_ID.
              let highestValue = Number(highest.PROVISION_GROUP_ID);
              that.globalModel.MaxPenaltyGroupID = String(highestValue + 1);

              let carriedintrest = data.data[0].CARRIED_INTERST;
              that.carriedintrest = carriedintrest;
              if (carriedintrest === 0) {
                // that.byId("getPartners").setEnabled(true);
                that.byId("onpressprovisionadd").setEnabled(true);
                that.byId("noteowner").setVisible(false);
                that.byId("carriedintrest0").setVisible(false);
                // that.byId("checkbox").setEditable(false);
              } else {
                // that.byId("getPartners").setEnabled(false);
                that.byId("onpressprovisionadd").setEnabled(false);
                that.byId("noteowner").setVisible(true);
                that.byId("carriedintrest0").setVisible(true);
              }
            }

            // if (that.recal == "true") {
            //   // Step 1: Identify duplicate START_DATE values
            //   const startDateCounts = data.data.reduce((acc, item) => {
            //     acc[item.START_DATE] = (acc[item.START_DATE] || 0) + 1;
            //     return acc;
            //   }, {});

            //   // Step 2: Filter records with duplicate START_DATE values
            //   const duplicates = data.data.filter(
            //     (item) => startDateCounts[item.START_DATE] > 1
            //   );
            //   that.duplicates = duplicates;
            //   if (that.duplicates.length !== 0) {
            //     // Step 3: Format duplicates for display
            //     let message = "Provision Groups with the same Begin Date:\n";
            //     duplicates.forEach((item) => {
            //       message += `Provision Group ID: ${item.PROVISION_GROUP_ID}, Begin Date: ${item.START_DATE}\n`;
            //     });

            //     // Step 4: Show in sap.m.MessageBox
            //     MessageBox.show(message, {
            //       icon: MessageBox.Icon.WARNING,
            //       title: "Provision Groups with the same Begin Date Found",
            //       actions: [MessageBox.Action.OK],
            //     });
            //   }
            // }

            // Process each element in the data.
            data.data.forEach((element) => {
              // Set a 'checked' property and format date values.
              element.checked = false;
              if (element.PROVISION_GROUP_ID == 1) {
                element.checked = true;
              }
              if (element.START_DATE) {
                var date = element.START_DATE.toString();
                var dataArray = date.split("-");
                var format =
                  dataArray[1] + "/" + dataArray[2] + "/" + dataArray[0];
                element.START_DATE_FORMAT = format.toString();
              } else {
                element.START_DATE_FORMAT = "";
              }
              if (element.END_DATE) {
                var date = element.END_DATE.toString();
                var dataArray = date.split("-");
                var format =
                  dataArray[1] + "/" + dataArray[2] + "/" + dataArray[0];
                element.END_DATE_FORMAT = format.toString();
              } else {
                element.END_DATE_FORMAT = "";
              }
            });

            // Map STATUS_CODE values to localized text.
            data.data.map((element) => {
              if (element.STATUS_CODE === sTextACT) {
                element.STATUS_CODE = sTextActive;
              } else if (element.STATUS_CODE === sTextINACT) {
                element.STATUS_CODE = sTextInactive;
              } else if (element.STATUS_CODE === sTextPEND) {
                element.STATUS_CODE = sTextPendingReview;
              } else if (element.STATUS_CODE === sTextPO) {
                element.STATUS_CODE = sTextPaidOut;
              }
            });
that.provisionlen = data.data.length;
that.provisiondata = data.data;

            // if (that.recal == "true") {
            //     that.byId("getPartners").setEnabled(true)
            // } else {
            //     that.byId("getPartners").setEnabled(false)
            // }
            // Create a model for the provision group table data.
            var oModelProvisionGroupTableData = new JSONModel(data);
            oModelProvisionGroupTableData.setSizeLimit(500);
            that.getView().setModel(oModelProvisionGroupTableData, "oModelProvisionGroupTableData");

            // Perform additional actions related to the loaded data.
            that.onSelectProvisionGroupTable();
            that.getView().getModel("oModelProvisionGroupTableData").refresh(true);
          },
          error: function (e) {},
        });

        // Refresh the main model.
        that.getView().getModel("oModel").refresh();
      },

      /**
       * Handles the addition of line items for provision.
       *
       * @function
       * @private
       */
      onSelectProvisionGroupTable: function (oEvent) {
        // Hide certain buttons if they are visible.
        var hidetBtn = this.byId("override");
        if (hidetBtn.getVisible()) {
          hidetBtn.setVisible(false);
        }
        var hidetBtn1 = this.byId("idNonSign");
        if (hidetBtn1.getVisible()) {
          hidetBtn1.setVisible(false);
        }
        var hidetBtn2 = this.byId("idSign");
        if (hidetBtn2.getVisible()) {
          hidetBtn2.setVisible(false);
        }
        var hidetBtn3 = this.byId("idNonSign1");
        if (hidetBtn3.getVisible()) {
          hidetBtn3.setVisible(false);
        }
        var hidetBtn4 = this.byId("idSign1");
        if (hidetBtn4.getVisible()) {
          hidetBtn4.setVisible(false);
        }

        // Disable the "save" button
        this.byId("save").setEnabled(false);
        var oSelect = this.globalModel.ProvisionGroupId;

        if (oEvent) {
          var oTable = oEvent.getSource();
          var iSelectedIndex = oTable.getSelectedIndex();
          if (iSelectedIndex < 0) {
            return;
          }
          oSelect = oTable
            .getContextByIndex(iSelectedIndex)
            .getObject().PROVISION_GROUP_ID;
        }

        // Update global models with the selected PROVISION_GROUP_ID.
        this.globalModel.PROVISION_GROUP_ID = oSelect;
        this.globalModel.ProvisionGroupId = oSelect;

        // // Make an AJAX request to get data related to the selected provision group.
        var that = this;
        
        that.onProvisionGl();
        that.getView().getModel("oModel").refresh();
        

        // Check if the loaded provision data is not empty.
        if (oEvent) {
          // Create an object with selected provision details and update the global model.
          let data = {
            provisionid: oTable.getContextByIndex(iSelectedIndex).getObject()
              .PROVISION_GROUP_ID,
            provisiondesc: oTable.getContextByIndex(iSelectedIndex).getObject()
              .PROVISION_GROUP_DESCRIPTION,
            carriedintrest: oTable.getContextByIndex(iSelectedIndex).getObject()
              .CARRIED_INTERST,
            status: oTable.getContextByIndex(iSelectedIndex).getObject()
              .STATUS_CODE,
            startdate: oTable.getContextByIndex(iSelectedIndex).getObject()
              .START_DATE_FORMAT,
            enddate: oTable.getContextByIndex(iSelectedIndex).getObject()
              .END_DATE_FORMAT,
            type: oTable.getContextByIndex(iSelectedIndex).getObject()
              .PROVISION_TYPE,
          };
          // Storing in global model
          that.globalModel.selectedprovision = data;
          
          that.provisionid = data.provisionid;
          that.description = data.provisiondesc;
          that.begindate = data.startdate;
          that.enddate = data.enddate;
          that.alldata = data;
          
          that.olddata = JSON.parse(JSON.stringify(data));
          if (that.provisionid) {
            that.byId("editbutton").setEnabled(true);
            that.byId("onpressprovisiondelete").setEnabled(true);
            // that.byId("editpartne").setEnabled(true);
            // that.byId("editpartners").setEnabled(true);
          } else {
            that.byId("editbutton").setEnabled(false);
            that.byId("onpressprovisiondelete").setEnabled(false);
            that.byId("editpartne").setEnabled(false);
            that.byId("editpartners").setEnabled(false);
          }
          that.carriedintrest = data.carriedintrest;
          if (that.carriedintrest === 0 || that.recal == "true") {
            that.byId("getPartners").setEnabled(true);
            that.byId("noteowner").setVisible(false);
            that.byId("carriedintrest0").setVisible(false);
          } else {
            that.byId("getPartners").setEnabled(false);
            that.byId("noteowner").setVisible(true);
            that.byId("carriedintrest0").setVisible(true);
          }
        }
        if (that.recal == "true") {
          that.onLoadAssignOwnersRecal();
        } else {
          that.onLoadAssignOwners();
        }
        // Refresh the main model.
        that.getView().getModel("oModel").refresh();
      },

      /**
       * Handles the saving of provision details.
       *
       * @function
       * @private
       */
      onSaveProvision: function () {
        // Get resource bundle text.
        var sTextitemssaved = this.oResourceBundle.getText("itemssaved");
        let apiflag = 0;
        // Get the number of items in the provision table.
        var oTableLength = this.byId("idProvisionGLTable").getRows();
        var table =
          this.byId("idProvisionGLTable").getModel("oModel").oData
            .loadprovision1;
        // Get relevant information from the UI.
        var payoutId = this.byId("idpayoutProvisionGroup").getText();
        var companyCodeProvision = this.byId(
          "idcompanyCodeProvision"
        ).getText();
        let bdate = this.byId("idbegindate").getText();
        var ventureIDProvision = this.byId("idventureProvisionGroup").getText();
        var PROVISION_GROUP_ID = this.globalModel.ProvisionGroupId;
        var oTreeTable = this.byId("idProvisionGLTable");
        var oBinding = oTreeTable.getBinding("rows");
        var oCostCenter = [];
        let alldata = this.globalModel.loadprovision1;
        const addKeyIfParentIsArray = (obj) => {
          if (Array.isArray(obj)) {
            obj.forEach((item) => {
              addKeyIfParentIsArray(item);
              // obj['NEW_KEY1'] = 'NEW_VALUE1';
            });
          } else if (typeof obj === "object" && obj !== null) {
            obj["PAYOUT_ID"] = payoutId;
            obj["PROVISION_GROUP_ID"] = PROVISION_GROUP_ID;
            if (obj["EXEMPT"]) {
              obj["SIGNATORY_PERCENTAGE"] = "";
              obj["NON_SIGNATORY_PERCENTAGE"] = "";
            }
            if (
              obj["SIGNATORY_PERCENTAGE"] &&
              obj["NON_SIGNATORY_PERCENTAGE"]
            ) {
              apiflag = 1;
            } else {
              apiflag = 0;
            }
            Object.values(obj).forEach((value) => {
              addKeyIfParentIsArray(value);
              // obj['NEW_KEY2'] = 'NEW_VALUE2';
            });
          }
        };
        alldata.forEach((obj) => {
          addKeyIfParentIsArray(obj);
        });
        //             this.globalModel.loadprovision1.forEach(context => {
        //     let oItem = context.getObject();
        //     let costcenter = oItem.ResponsibleCostCenter;
        //     let wbselement = oItem.WBSElement;
        //     let wbselementdesc = oItem.WBSDescription;
        //     let exemptt = oItem.EXEMPT;

        //     // Check if exemptt is true, set sign and nonsign to empty strings.
        //     let sign = "";
        //     let nonsign = "";
        //     if (!exemptt) {
        //         sign = oItem.SIGNATORY_PERCENTAGE;
        //         nonsign = oItem.NON_SIGNATORY_PERCENTAGE;
        //     }

        //     oCostCenter.push({
        //         'PAYOUT_ID': payoutId,
        //         'CompanyCode': companyCodeProvision,
        //         'JointVenture': ventureIDProvision,
        //         'ResponsibleCostCenter': costcenter,
        //         'PROVISION_GROUP_ID': PROVISION_GROUP_ID,
        //         'WBSElement': wbselement,
        //         'WBSDescription': wbselementdesc,
        //         'SIGNATORY_PERCENTAGE': sign,
        //         'NON_SIGNATORY_PERCENTAGE': nonsign,
        //         'EXEMPT': exemptt
        //     });
        // });
        if (apiflag == 1) {
          var that = this;
          // Convert the data to JSON string.
          let postData = JSON.stringify(alldata);
          // Make an AJAX request to save provision details.
          const logs = that.generateAuditLogs(alldata);
          
          let header = that.globalModel.payoutviewsummary;
          let additionalfields= that.globalModel.additionalfields
          let additionalfieldsAFE=  that.globalModel.additionalfieldsAFE
          // Show BusyIndicator during the asynchronous operation
          BusyIndicator.show(0);

          // Simulate an asynchronous operation with a timeout
          setTimeout(function () {
            // Hide BusyIndicator after the timeout
            BusyIndicator.hide();
          $.ajax({
            url: that.URL + "/WBSProHierarchyadd",
            type: "POST",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            async: false,
            data: postData,
            contentType: "application/json; charset=utf-8",
            success: function (data) {
              that.gotofinal = "wbsadd"
              // Refresh provision data and hide buttons.
              that.onProvisionGl();
              MessageToast.show(sTextitemssaved);
              var hidetBtn = that.byId("override");
              if (hidetBtn.getVisible()) {
                hidetBtn.setVisible(false);
              }
              var hidetBtn1 = that.byId("idNonSign");
              if (hidetBtn1.getVisible()) {
                hidetBtn1.setVisible(false);
              }
              var hidetBtn2 = that.byId("idSign");
              if (hidetBtn2.getVisible()) {
                hidetBtn2.setVisible(false);
              }
              var hidetBtn3 = that.byId("idNonSign1");
              if (hidetBtn3.getVisible()) {
                hidetBtn3.setVisible(false);
              }
              var hidetBtn4 = that.byId("idSign1");
              if (hidetBtn4.getVisible()) {
                hidetBtn4.setVisible(false);
              }
              // Clear the values in Signatory and Non-Signatory input fields.
              that.byId("idSign").setValue("");
              that.byId("idNonSign").setValue();
              // Disable buttons and refresh the model.
              that.byId("save").setEnabled(false);
              that.byId("clear").setEnabled(false);
              that.byId("getacc").setEnabled(false);
              that.byId("pulldown").setVisible(false);
              // Generate and log audit logs

              that.onPostAuditLogsWBSProvision(logs);
               // Show BusyIndicator during the asynchronous operation
          BusyIndicator.show(0);

          // Simulate an asynchronous operation with a timeout
          setTimeout(function () {
            // Hide BusyIndicator after the timeout
            BusyIndicator.hide();
              // Make an AJAX request to fetch cost center data for the specified payout ID
              $.ajax({
                url: that.URL + `/jvdisplay?PAYOUT_ID=${payoutId}`,
                type: 'GET',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                dataType: "json",
                async: false,
                success: function (jvdata) {
                  let owners = jvdata.data
          let final = []
          for (var i = 0; i < owners.length; i++) {
            owners[i];
            let output = {
              "provisiongroup": owners[i].PROVISION_GROUP_ID,
              "jvpartner": owners[i].JV_CI_PARTNER,
              "partnerdescription": owners[i].PARTNER_DESCRIPTION,
                // "equitygroupid": owners[i].JV_EQUITY_GROUP_ID,
                "equitygroupdescription": owners[i].EQUITY_GROUP_DESCRIPTION
            }
            final.push(output)
          }
            
let overallprov = []
that.provisiondata.map(ele=>{
  overallprov.push({
    "group": ele.PROVISION_GROUP_ID,
        "description": ele.PROVISION_GROUP_DESCRIPTION,
        "status": ele.STATUS_CODE,
        "carriedinterest": ele.CARRIED_INTERST,
        "begindate": ele.START_DATE_FORMAT,
        "enddate": ele.END_DATE_FORMAT
  })
})

let headerinfo = {
"payoutid": header.payoutID,
  "payoutstatus": header.status,
  "payouttype": header.payoutType,
  "companyname": header.companyCodename,
  "companycode": header.companyCode,
  "joa": additionalfields.JOA,
  "country": additionalfields.COUNTRY,
  "state": additionalfields.STATE,
  "county": additionalfields.COUNTY,
  "afeid": additionalfieldsAFE.AFE_ID,
  "afedescription": additionalfieldsAFE.AFE_DESCRIPTION
}
                let maildata = {
                  "provisiongroup": overallprov,
                  "owners": final,
                  // "penaltypercentages": penaltypercen
                  "headerinfo": headerinfo
                }
                // console.log("maildata", maildata);
               that.maildata = maildata
                  // Make a second AJAX request to get additional owner details.
              jQuery.ajax({
                type: "POST",
                url: that.URL + `/MailTrigger?Payout_ID=${payoutId}&CREATED_BY=${that.globalModel.userinfoo}&VENTURE=${ventureIDProvision}&BEGIN_DATE=${bdate}`,
                contentType: "application/json; charset=utf-8",
                data: JSON.stringify(maildata),
                async: false,
                headers: {
                  auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                },
                success: async function (email) {
                  console.log("email", email);
                },
                error: function (e) {
                  console.log("error", e);
                },
              });
        },
        error: function(e){
          console.log("error", e);
          
        } 
      });
    });
              that.getView().getModel("oModel").refresh();
            },
            error: function (e) {
              MessageBox.error(e.responseText);
            },
          });
        });
          if (that.carriedintrest !== 0) {
            // Save Assign Owners
            let selectedOwners = {
              PAYOUT_ID: payoutId,
              PROVISION_GROUP_ID: PROVISION_GROUP_ID,
              EXPENSE_VENTURE: ventureIDProvision,
              JV_CI_PARTNER: "",
              PARTNER_DESCRIPTION: "",
              EQUITY_GROUP_ID: "",
              EQUITY_GROUP_DESCRIPTION: "",
              // "CREATED_BY": that.globalModel.userinfoo
            };

            // Make an AJAX request to add selected owners.
            $.ajax({
              url: this.URL + `/jvadd?CREATED_BY=${that.globalModel.userinfoo}`,
              type: "POST",
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
              },
              data: selectedOwners,
              contentType: "application/x-www-form-urlencoded",
              success: function (response) {},
              error: function (e) {},
            });
          }
        } else {
          MessageBox.error("Please enter all percentages");
        }
        // Refresh provision data, show success message, and refresh the model.
        // that.onProvisionGl();

        // this.getView().getModel("oModel").refresh();
      },

      /**
       * Handles the opening of a popup to view details of an equity group.
       *
       * @function
       * @private
       * @param {sap.ui.base.Event} oEvent - The event object.
       */
      onViewEquityGroupPopup: function (oEvent) {
        // Get equity group ID from the selected row in the table.
        var equityGroupID = oEvent
          .getSource()
          .getBindingContext("oModelglAssignOwnerData")
          .getObject().JntOpgAgrmtEquityGrp;

        // Get venture ID and company code from the UI.
        var ventureIDProvision = this.byId("idventureProvisionGroup").getText();
        var companyCodeProvision = this.byId(
          "idcompanyCodeProvision"
        ).getText();

        // Get view and reference to the current execution context.
        var oView = this.getView();
        var that = this;

        // Make an AJAX request to get partner details for the selected equity group.
        $.ajax({
          url:
            that.URL +
            `/prapartnerdetails_cc_2022/` +
            ventureIDProvision +
            `/` +
            equityGroupID +
            "/" +
            companyCodeProvision,
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          dataType: "json",
          success: function (data) {
            // Update global model with equity group details.
            that.globalModel.EquityGroupList = data.data;

            // Create a model for the equity group list and set it to the view.
            var oModelEquityGroupList = new JSONModel(data);
            oModelEquityGroupList.setSizeLimit(500);
            that
              .getView()
              .setModel(oModelEquityGroupList, "oModelEquityGroupList");
            // Refresh the equity group list model.
            that.getView().getModel("oModelEquityGroupList").refresh();
          },
          error: function (e) {},
        });

        // Check if the fragment for the equity group view is not loaded.
        if (!that.pErrorLogPopover) {
          that.pErrorLogPopover = Fragment.load({
            // Load the fragment asynchronously.
            id: oView.getId(),
            name: "payoutdev.view.provision_equity_group_view",
            controller: that,
          }).then(function (oDialog) {
            // Add the fragment as a dependent and return the dialog.
            oView.addDependent(oDialog);
            return oDialog;
          });
        }

        // Open the equity group view dialog.
        that.pErrorLogPopover.then(function (oDialog) {
          oDialog.open();
        });
      },

      /**
       * Handles the closing of the equity group view popup.
       *
       * @function
       * @private
       */
      onCloseEquityGroup: function () {
        // Destroy the equity group view dialog.
        this.byId("provision_equity_group_view").destroy();

        // Set the reference to the dialog to undefined.
        this.pErrorLogPopover = undefined;
      },

      /**
       * Handles the addition of selected owners to the provision group.
       *
       * @function
       * @private
       */
      onProvisionAssignOwnersAdd: function () {
        // Get resource bundle text.
        var sTextitemssaved = this.oResourceBundle.getText("itemssaved");

        // Get relevant information from the UI.
        var payoutId = this.byId("idpayoutProvisionGroup").getText();
        var ventureIDProvision = this.byId("idventureProvisionGroup").getText();
        var companyCodeProvision = this.byId(
          "idcompanyCodeProvision"
        ).getText();
        var PROVISION_GROUP_ID = this.globalModel.PROVISION_GROUP_ID;

        // Get the selected items from the provision assign owners table.
        var oTable = this.byId("idProvisionAssignOwnersTable");
        var itemIndex = oTable.indexOfItem(oTable.getSelectedItem());
        var selectedOwners = [];
        let jvowners = [];
        // If items are selected, populate the selectedOwners array.
        if (itemIndex !== -1) {
          var oItems = oTable.getSelectedItems();
          for (var i = 0; i < oItems.length; i++) {
            let JV_CI_PARTNER = oItems[i].getAggregation("cells")[0].getText();
            let PARTNER_DESCRIPTION = oItems[i]
              .getAggregation("cells")[1]
              .getText();
            let EQUITY_GROUP_ID = oItems[i]
              .getAggregation("cells")[2]
              .getText();
            let EQUITY_GROUP_DESCRIPTION = oItems[i]
              .getAggregation("cells")[3]
              .getText();
            jvowners.push(JV_CI_PARTNER);
            selectedOwners.push({
              PAYOUT_ID: payoutId,
              PROVISION_GROUP_ID: PROVISION_GROUP_ID,
              EXPENSE_VENTURE: ventureIDProvision,
              JV_CI_PARTNER: JV_CI_PARTNER,
              PARTNER_DESCRIPTION: PARTNER_DESCRIPTION,
              EQUITY_GROUP_ID: EQUITY_GROUP_ID,
              EQUITY_GROUP_DESCRIPTION: EQUITY_GROUP_DESCRIPTION,
            });
          }
        }
        let oOwnner = jvowners.join(",");
        var that = this;
        // Make an AJAX request to add selected owners.
        $.ajax({
          url: that.URL + `/jvadd?CREATED_BY=${that.globalModel.userinfoo}`,
          type: "POST",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          data: JSON.stringify(selectedOwners),
          contentType: "application/json; charset=utf-8",
          success: function (response) {
            that.gotofinal = "ownersadd"
            // Show success message.
            MessageToast.show(sTextitemssaved);
            let oPayLoad = {
              sMode: "NEW",
              sDescription: `Owner ${oOwnner} has been assigned to Provision Group ID ${PROVISION_GROUP_ID} associated with Payout ID ${payoutId}`,
              sOldValue: "N/A",
              sNewValue: oOwnner,
            };

            that.onPostAuditLogs(oPayLoad);
            // Make an AJAX request to get provision GL data.
            // jQuery.ajax({
            //     type: "GET",
            //     headers: {
            //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
            //     },
            //     contentType: "application/json",
            //     url: that.URL + `/egvalidation?PAYOUT_ID=${payoutId}`,
            //     dataType: "json",
            //     success: function (data) {
            //     },
            //     error:function () {
            //     },
            // });
          },
          error: function (e) {
            console.log("error", e);
          },
        });

        // Refresh the main model and load assigned owners.
        this.getView().getModel("oModel").refresh();
        if (that.recal == "true") {
          that.onLoadAssignOwnersRecal();
        } else {
          that.onLoadAssignOwners();
        }
      },

      onProvisionAssignOwnersEdit: function () {
        let that = this;
        var sTextEditingProvisionnotallowed = that.oResourceBundle.getText(
          "EditingProvisionnotallowed"
        );
        if (
          (this.monthlylen == 0 && that.recal == "false") ||
          that.recal == "true" ||
          that.recal == "Egvalidation"
        ) {
          var oView = that.getView();
          // Check if the popover has been loaded
          if (!that.pErrorLogPopover) {
            // Load the popover as a fragment
            that.pErrorLogPopover = Fragment.load({
              id: oView.getId(),
              name: "payoutdev.view.assignowners_edit",
              controller: that,
            }).then(function (oDialog) {
              // Add the loaded popover as a dependent to the view
              oView.addDependent(oDialog);
              return oDialog;
            });
          }

          // Open the popover
          that.pErrorLogPopover.then(function (oDialog) {
            oDialog.open();
          });
        } else {
          // Shows a warning message if editing provision is not allowed.
          MessageBox.warning(sTextEditingProvisionnotallowed);
        }
      },

      onSaveEditOwners: function () {
        // Get resource bundle text.
        var sTextitemssaved = this.oResourceBundle.getText("itemssaved");
        BusyIndicator.show(0);
        // Get relevant information from the UI.
        var payoutId = this.byId("idpayoutProvisionGroup").getText();
        var ventureIDProvision = this.byId("idventureProvisionGroup").getText();
        var companyCodeProvision = this.byId(
          "idcompanyCodeProvision"
        ).getText();
        var PROVISION_GROUP_ID = this.globalModel.PROVISION_GROUP_ID;
        // Resource bundle texts
        var sTextDeleteWarn = this.oResourceBundle.getText("DeleteWarn");
        var sTextDeleteConfirm = this.oResourceBundle.getText("DeleteConfirm");

        // Get the selected items from the provision assign owners table.
        var oTable = this.byId("idProvisionAssignOwnersTableedit");
        var itemIndex = oTable.indexOfItem(oTable.getSelectedItem());
        var selectedOwners = [];
        let jvowners = [];
        // If items are selected, populate the selectedOwners array.
        if (itemIndex !== -1) {
          var oItems = oTable.getSelectedItems();
          for (var i = 0; i < oItems.length; i++) {
            let JV_CI_PARTNER = oItems[i].getAggregation("cells")[0].getText();
            let PARTNER_DESCRIPTION = oItems[i]
              .getAggregation("cells")[1]
              .getText();
            let EQUITY_GROUP_ID = oItems[i]
              .getAggregation("cells")[2]
              .getText();
            let EQUITY_GROUP_DESCRIPTION = oItems[i]
              .getAggregation("cells")[3]
              .getText();
            jvowners.push(JV_CI_PARTNER);
            selectedOwners.push({
              PAYOUT_ID: payoutId,
              PROVISION_GROUP_ID: PROVISION_GROUP_ID,
              EXPENSE_VENTURE: ventureIDProvision,
              JV_CI_PARTNER: JV_CI_PARTNER,
              PARTNER_DESCRIPTION: PARTNER_DESCRIPTION,
              EQUITY_GROUP_ID: EQUITY_GROUP_ID,
              EQUITY_GROUP_DESCRIPTION: EQUITY_GROUP_DESCRIPTION,
            });
          }
        }
        let oOwner = jvowners.join(", ");
        let oPayLoad = {
          sMode: "UPDATE",
          sDescription: `Owner ${oOwner} has been updated for Provision Group ID ${PROVISION_GROUP_ID} associated with Payout ID: ${payoutId}`,
          sOldValue: this.oldownervalue,
          sNewValue: oOwner,
        };
        var that = this;
        // Show confirmation dialog
        sap.m.MessageBox.show(
          "Do you want to update the data?",
          sap.m.MessageBox.Icon.QUESTION,
          "Confirmation",
          [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
          function (oAction) {
            if (oAction === sap.m.MessageBox.Action.YES) {
              // Perform deletion on YES action
              jQuery.ajax({
                type: "DELETE",
                headers: {
                  auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                },
                contentType: "application/json",
                url:
                  that.URL +
                  `/jvdelete?PAYOUT_ID=${payoutId}&PROVISION_GROUP_ID=${PROVISION_GROUP_ID}`,
                dataType: "json",
                success: function (data) {
                  // that.onLoadAssignOwners();
                  // that.getView().getModel("oModel").refresh();
                  // Make an AJAX request to add selected owners.
                  $.ajax({
                    url:
                      that.URL +
                      `/jvadd?CREATED_BY=${that.globalModel.userinfoo}`,
                    type: "POST",
                    headers: {
                      auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                    },
                    data: JSON.stringify(selectedOwners),
                    contentType: "application/json; charset=utf-8",

                    success: function (response) {
                      that.gotofinal = "ownersadd"
                      BusyIndicator.hide();
                      that.byId("egnote").setVisible(false);
                      // console.log("response", response);
                      // Show success message.
                      that.onLoadAssignOwners();
                      that.getView().getModel("oModel").refresh();
                      MessageToast.show("Owners updated successfully");

                      that.onPostAuditLogs(oPayLoad);
                    },
                    error: function (e) {
                      BusyIndicator.hide();
                      console.log("error", e);
                    },
                  });
                },
                error: function (e) {
                  console.log("error", e);
                },
              });
            }
          }
        );
        // Destroy the popover and reset the reference.
        this.byId("assignowners_edit").destroy();
        this.pErrorLogPopover = undefined;
      },

      onCloseEditOwners: function () {
        // Destroy the popover and reset the reference.
        this.byId("assignowners_edit").destroy();
        this.pErrorLogPopover = undefined;
      },

      onProvisionAssignProvisionEdit: function () {
        let that = this;
        function assignTempIndex(obj, prefix) {
          obj.newIndex = prefix;
  
          if (Array.isArray(obj.PARENT)) {
              obj.PARENT.forEach((child, index) => {
                  assignTempIndex(child, `${prefix},${index}`);
              });
          }
          return obj;
        }
        let tempIndexAdd = []
        for (let i = 0; i < that.globalModel.loadprovisionedit.length; i++) {
          // Start with the root object and assign tempindex
          let tempIndex = assignTempIndex(that.globalModel.loadprovisionedit[i], i);
          tempIndexAdd.push(tempIndex)
        }
        
        that.globalModel.loadprovisionedit = tempIndexAdd
        // that.globalModel.loadprovisionedit = that.globalModel.GLDisplay;

        var sTextEditingProvisionnotallowed = that.oResourceBundle.getText(
          "EditingProvisionnotallowed"
        );
        // Check conditions for allowing editing

        if (
          (this.monthlylen == 0 && that.recal == "false") ||
          that.recal == "true" ||
          that.recal == "Egvalidation"
        ) {
          var oView = that.getView();
          // Check if the popover has been loaded
          if (!that.pErrorLogPopover) {
            // Load the popover as a fragment
            that.pErrorLogPopover = Fragment.load({
              id: oView.getId(),
              name: "payoutdev.view.wbs_provision_edit",
              controller: that,
            }).then(function (oDialog) {
              // Add the loaded popover as a dependent to the view
              oView.addDependent(oDialog);
              return oDialog;
            });
          }

          // Open the popover
          that.pErrorLogPopover.then(function (oDialog) {
            oDialog.open();
          });
        } else {
          // Shows a warning message if editing provision is not allowed.
          MessageBox.warning(sTextEditingProvisionnotallowed);
        }
      },

      onSaveEditProvision: function () {
        // Get resource bundle text.
        var sTextitemssaved = this.oResourceBundle.getText("itemssaved");
        let apiflag = 0;
        // Get relevant information from the UI.
        var payoutId = this.byId("idpayoutProvisionGroup").getText();
        var ventureIDProvision = this.byId("idventureProvisionGroup").getText();
        var PROVISION_GROUP_ID = this.globalModel.ProvisionGroupId;

        let alldata = this.globalModel.loadprovisionedit;
        const addKeyIfParentIsArray = (obj) => {
          if (Array.isArray(obj)) {
            obj.forEach((item) => {
              addKeyIfParentIsArray(item);
              // obj['NEW_KEY1'] = 'NEW_VALUE1';
            });
          } else if (typeof obj === "object" && obj !== null) {
            obj["PAYOUT_ID"] = payoutId;
            obj["PROVISION_GROUP_ID"] = PROVISION_GROUP_ID;
            if (obj["EXEMPT"]) {
              obj["SIGNATORY_PERCENTAGE"] = "";
              obj["NON_SIGNATORY_PERCENTAGE"] = "";
            }
            if (
              obj["SIGNATORY_PERCENTAGE"] &&
              obj["NON_SIGNATORY_PERCENTAGE"]
            ) {
              apiflag = 1;
            } else {
              apiflag = 0;
            }
            Object.values(obj).forEach((value) => {
              addKeyIfParentIsArray(value);
              // obj['NEW_KEY2'] = 'NEW_VALUE2';
            });
          }
        };
        alldata.forEach((obj) => {
          addKeyIfParentIsArray(obj);
        });
        if (apiflag == 1) {
          var that = this;
          // Convert the data to JSON string.
          let postData = JSON.stringify(alldata);
          // Make an AJAX request to save provision details.

          let logs = that.generateAuditLogsEditWbsProvision(alldata);
          // console.log(JSON.stringify(logs, null, 2));

          // Show confirmation dialog
          sap.m.MessageBox.show(
            "Do you want to update the data?",
            sap.m.MessageBox.Icon.QUESTION,
            "Confirmation",
            [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
            function (oAction) {
              if (oAction === sap.m.MessageBox.Action.YES) {
                // Perform deletion on YES action
                jQuery.ajax({
                  type: "DELETE",
                  headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                  },
                  contentType: "application/json",
                  url:
                    that.URL +
                    `/WBSProdelete?PAYOUT_ID=${payoutId}&PROVISION_GROUP_ID=${PROVISION_GROUP_ID}`,
                  dataType: "json",
                  success: function (data) {
                    that.onLoadAssignOwners();
                    that.getView().getModel("oModel").refresh();
                    // Make an AJAX request to add selected owners.
                    $.ajax({
                      // url: that.URL + "/WBSProadd",
                      url: that.URL + "/WBSProHierarchyadd",
                      type: "POST",
                      headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                      },
                      data: postData,
                      contentType: "application/json; charset=utf-8",
                      success: function (data) {
                        that.gotofinal = "wbsadd"
                        // Refresh provision data and hide buttons.
                        that.onProvisionGl();
                        MessageToast.show(sTextitemssaved);
                        //  var hidetBtn = that.byId("override");
                        //  if (hidetBtn.getVisible()) {
                        //      hidetBtn.setVisible(false);
                        //  }
                        //  var hidetBtn1 = that.byId("idNonSign");
                        //  if (hidetBtn1.getVisible()) {
                        //      hidetBtn1.setVisible(false);
                        //  }
                        //  var hidetBtn2 = that.byId("idSign");
                        //  if (hidetBtn2.getVisible()) {
                        //      hidetBtn2.setVisible(false);
                        //  }
                        //  var hidetBtn3 = that.byId("idNonSign1");
                        //  if (hidetBtn3.getVisible()) {
                        //      hidetBtn3.setVisible(false);
                        //  }
                        //  var hidetBtn4 = that.byId("idSign1");
                        //  if (hidetBtn4.getVisible()) {
                        //      hidetBtn4.setVisible(false);
                        //  }
                        // Clear the values in Signatory and Non-Signatory input fields.
                        that.byId("idSign").setValue("");
                        that.byId("idNonSign").setValue();
                        // Disable buttons and refresh the model.
                        //  that.byId("save").setEnabled(false);
                        //  that.byId("clear").setEnabled(false);
                        //  that.byId("getacc").setEnabled(false);
                        //  that.byId("pulldown").setVisible(false);
                        // Destroy the popover and reset the reference.
                        that.byId("assignprovision_edit").destroy();
                        that.pErrorLogPopover = undefined;
                        that.getView().getModel("oModel").refresh();

                        //  that.onPostAuditLogs(oPayLoad)
                        that.onPostAuditLogsWBSProvision(logs);
                      },
                      error: function (e) {
                        MessageBox.error(e.responseText);
                      },
                    });
                  },
                  error: function (e) {
                    console.log("error", e);
                  },
                });
              }
            }
          );

          if (that.carriedintrest !== 0) {
            // Save Assign Owners
            let selectedOwners = {
              PAYOUT_ID: payoutId,
              PROVISION_GROUP_ID: PROVISION_GROUP_ID,
              EXPENSE_VENTURE: ventureIDProvision,
              JV_CI_PARTNER: "",
              PARTNER_DESCRIPTION: "",
              EQUITY_GROUP_ID: "",
              EQUITY_GROUP_DESCRIPTION: "",
            };

            // Make an AJAX request to add selected owners.
            $.ajax({
              url: this.URL + `/jvadd?CREATED_BY=${that.globalModel.userinfoo}`,
              type: "POST",
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
              },
              data: selectedOwners,
              contentType: "application/x-www-form-urlencoded",
              success: function (response) {},
              error: function (e) {},
            });
          }
        } else {
          MessageBox.error("Please enter all percentages");
        }
      },

      onCloseEditProvision: function () {
        // Destroy the popover and reset the reference.
        this.byId("assignprovision_edit").destroy();
        this.pErrorLogPopover = undefined;
      },

      /**
       * Loads and displays assigned owners for the selected provision group.
       *
       * @function
       * @private
       */
      onLoadAssignOwners: function () {
        // Disable the "Save Partners" button initially.
        this.byId("savePartners").setEnabled(false);

        // Get references and necessary information.
        var that = this;
        var payOutId = that.globalModel.PayoutProvison;
        var provGroupId = that.globalModel.ProvisionGroupId;
        var companyCodeProvision = this.byId(
          "idcompanyCodeProvision"
        ).getText();

        // Check if a provision group is selected.
        if (!provGroupId == "") {
          var oModelglAssignOwnerData;
          // Get venture ID from the UI.
          var ventureIDProvision = that
            .byId("idventureProvisionGroup")
            .getText();

          // Show busy indicator during data loading.
          BusyIndicator.show(0);

          // Simulate an asynchronous delay before making AJAX requests.
          setTimeout(function () {
            // Hide busy indicator.
            BusyIndicator.hide();

            // Make an AJAX request to get assigned owners data.
            jQuery.ajax({
              type: "GET",
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
              },
              contentType: "application/json",
              url:
                that.URL +
                "/pracomparedowner_cc_2022/" +
                companyCodeProvision +
                "/" +
                ventureIDProvision +
                "/" +
                payOutId +
                "/" +
                provGroupId,
              dataType: "json",
              async: false,
              success: function (data) {
                // Check if the provision group table is empty.
                var oTableLength1 = that
                  .getView()
                  .getModel("oModelProvisionGroupTableData");
                if (oTableLength1.oData.data.length == 0) {
                  data = [];
                }

                // Update the global model with assigned owners data.
                that.globalModel.ProvisionOwnerData = data;

                // Make a second AJAX request to get additional owner details.
                jQuery.ajax({
                  type: "GET",
                  contentType: "application/json",
                  url:
                    that.URL +
                    `/jvdisplay?PAYOUT_ID='${payOutId}'&PROVISION_GROUP_ID=%27` +
                    provGroupId +
                    "%27",
                  dataType: "json",
                  headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                  },
                  success: async function (data2) {
                    // Update global model with the number of assigned owners.
                    that.globalModel.assignownerlen = data2.data.length;
                    that.ownerdata = data2.data
                    
                    let oldownervalue = [];
                    data2.data.map((element) => {
                      if (element.JV_CI_PARTNER) {
                        oldownervalue.push(element.JV_CI_PARTNER);
                      }
                    });
                    that.oldownervalue = oldownervalue;
                    // Check if no provision group is selected or there are no assigned owners.
                    if (!provGroupId || data2.data.length == 0) {
                      data = [];
                    }

                    // Load and combine owner data.
                    let LoadOwners = await that.onLoop(data, data2);
                    // Update global model with combined owner data.
                    that.globalModel.glAssignOwnerData = LoadOwners;
                    // Sort by JntOpgAgrmtEquityGrp field
                    LoadOwners.sort((a, b) => {
  if (a.JntOpgAgrmtEquityGrp < b.JntOpgAgrmtEquityGrp) return -1;
  if (a.JntOpgAgrmtEquityGrp > b.JntOpgAgrmtEquityGrp) return 1;
  return 0;
});

                    // Create a model for the owner data and set it to the view.
                    oModelglAssignOwnerData = new JSONModel(LoadOwners);
                    oModelglAssignOwnerData.setSizeLimit(500);
                    that
                      .getView()
                      .setModel(
                        oModelglAssignOwnerData,
                        "oModelglAssignOwnerData"
                      );
                    that
                      .getView()
                      .getModel("oModelglAssignOwnerData")
                      .refresh();

                    let oModelglAssignOwnerDataa = new JSONModel(LoadOwners);
                    oModelglAssignOwnerDataa.setSizeLimit(500);
                    that
                      .getView()
                      .setModel(
                        oModelglAssignOwnerDataa,
                        "oModelglAssignOwnerDataa"
                      );
                    // Check the length of the provision assign owners table.
                    var oTableLength = that
                      .byId("idProvisionAssignOwnersTable")
                      .getItems().length;

                    // Enable or disable the "Get Partners" button based on the table length.
                    if (oTableLength === 0 && that.carriedintrest === 0) {
                      that.byId("getPartners").setEnabled(true);
                      that.byId("editpartners").setEnabled(false);
                    } else {
                      that.byId("getPartners").setEnabled(false);
                      that.byId("editpartners").setEnabled(true);
                    }

                    // if (!data.carriedintrest == "") {
                    //     that.byId("getPartners").setEnabled(false)
                    //   } else {
                    //       that.byId("getPartners").setEnabled(true)
                    //   }
                  },
                  error: function (e) {},
                });
              },
              error: function (e) {},
            });
            // Refresh the main model.
            that.getView().getModel("oModel").refresh();
          });
        }
      },

      /**
       * Loads and displays new assigned owners for the selected provision group.
       *
       * @function
       * @private
       */
      onLoadNewAssignOwners: function () {
        var that = this;
        // Resource Bundle
        var sTextNoCarriedInterest =
          that.oResourceBundle.getText("NoCarriedInterest");

        // Enable the "Save Partners" button.
        that.byId("savePartners").setEnabled(true);

        // Get relevant information from the UI.
        var payOutId = that.globalModel.PayoutProvison;
        var provGroupId = that.globalModel.ProvisionGroupId;
        var oModelglAssignOwnerData;
        var ventureIDProvision = this.byId("idventureProvisionGroup").getText();
        var companyCodeProvision = this.byId(
          "idcompanyCodeProvision"
        ).getText();
        // if (this.recal != "true") {
          // Make an AJAX request to get new assigned owners data.
          jQuery.ajax({
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url:
              that.URL +
              "/pracomparedowner_cc_2022/" +
              companyCodeProvision +
              "/" +
              ventureIDProvision +
              "/" +
              payOutId +
              "/" +
              provGroupId,
            dataType: "json",
            success: function (data) {
              // Check if data is available.
              if (data.length !== 0) {
                // Update the global model with new assigned owners data.
                that.globalModel.ProvisionOwnerData = data;

                // Map the data and add a 'checked' property.
                let LoadOwners = data.map(function (iterateBtp) {
                  iterateBtp.checked = false;
                  return iterateBtp;
                });

                // Update the global model with the mapped data.
                that.globalModel.glAssignOwnerData = LoadOwners;
// Sort by JntOpgAgrmtEquityGrp field
LoadOwners.sort((a, b) => {
  if (a.JntOpgAgrmtEquityGrp < b.JntOpgAgrmtEquityGrp) return -1;
  if (a.JntOpgAgrmtEquityGrp > b.JntOpgAgrmtEquityGrp) return 1;
  return 0;
});

const uniqueSources = [...new Set(LoadOwners.filter(item => item.STATUS == true))];
                // Create a model for the owner data and set it to the view.
                oModelglAssignOwnerData = new JSONModel(uniqueSources);
                oModelglAssignOwnerData.setSizeLimit(500);
                that.getView().setModel(oModelglAssignOwnerData, "oModelglAssignOwnerData");
                  
                that.getView().getModel("oModelglAssignOwnerData").refresh();

                let oModelglAssignOwnerDataa = new JSONModel(LoadOwners);
                oModelglAssignOwnerDataa.setSizeLimit(500);
                that
                  .getView()
                  .setModel(
                    oModelglAssignOwnerDataa,
                    "oModelglAssignOwnerDataa"
                  );
              } else {
                // Show information message if there is no carried interest.
                MessageBox.information(sTextNoCarriedInterest);
              }
            },
            error: function (e) {},
          });
        // } else {
        //   // Get unique sources
        //   const uniqueSources = [
        //     ...new Set(that.duplicates.map((item) => item.PROVISION_GROUP_ID)),
        //   ];
        //   let uniqueGroup = uniqueSources.includes(provGroupId);
        //   if (that.duplicates.length !== 0 && uniqueGroup == true) {
        //     // Step 3: Format duplicates for display
        //     let message = "Provision Groups with the same Begin Date:\n";
        //     that.duplicates.forEach((item) => {
        //       message += `Provision Group ID: ${item.PROVISION_GROUP_ID}, Begin Date: ${item.START_DATE}\n`;
        //     });

        //     // Step 4: Show in sap.m.MessageBox
        //     MessageBox.show(message, {
        //       icon: MessageBox.Icon.WARNING,
        //       title: "Provision Groups with the same Begin Date Found",
        //       actions: [MessageBox.Action.OK],
        //     });
        //   } else {
        //     // Make an AJAX request to get new assigned owners data.
        //     jQuery.ajax({
        //       type: "GET",
        //       headers: {
        //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
        //       },
        //       contentType: "application/json",
        //       // url: that.URL + `/getrecalowners?STATUS=Y,N&PAYOUT_ID=${payOutId}`,
        //       url: that.URL + `/getRecalOwnersNew`,
        //       dataType: "json",
        //       success: function (datarecal) {
        //         // Check if data is available.
        //         if (datarecal.data.length !== 0) {
        //           // Map STATUS_CODE values to localized text.
        //           datarecal.data.map((element) => {
        //             if (element.PARTN) {
        //               element.JointVenturePartner = parseInt(element.PARTN);
        //             }
        //             if (element.PARTNER_DESCRIPTION) {
        //               element.JointVenturePartnerName =
        //                 element.PARTNER_DESCRIPTION;
        //             }
        //             if (element.EGRUP) {
        //               element.JntOpgAgrmtEquityGrp = element.EGRUP;
        //             }
        //             if (element.EQUITY_GROUP_DESCRIPTION) {
        //               element.JntOpgAgrmtEquityGrpText =
        //                 element.EQUITY_GROUP_DESCRIPTION;
        //             }
        //             if (element.STATUS === "Y") {
        //               element.STATUS = true;
        //             }
        //           });

        //           let enddate = that.enddate;
        //           let startdate = that.begindate;

        //           startdate = startdate.split("/");
        //           startdate = startdate[0] + "/" + startdate[2];
        //           enddate = enddate.split("/");
        //           enddate = enddate[0] + "/" + enddate[2];
        //           // Function to convert mm/yyyy format to a Date object (first day of the month)
        //           function convertToDate(dateStr) {
        //             var [month, year] = dateStr.split("/"); // Split the string by "/"
        //             return new Date(year, month - 1, 1); // month - 1 because months are 0-indexed
        //           }

        //           // Convert start and end dates to Date objects
        //           var startDateObj = convertToDate(startdate);
        //           var endDateObj = convertToDate(enddate);

        //           // Filter the data based on EXTRACTED_DATE being between startDateObj and endDateObj
        //           var filteredData = datarecal.data.filter(function (item) {
        //             var extractedDate = new Date(item.EXTRACTED_DATE);
        //             return (
        //               extractedDate >= startDateObj &&
        //               extractedDate <= endDateObj
        //             );
        //           });
        //           // Update the global model with new assigned owners data.
        //           // that.globalModel.ProvisionOwnerData = datarecal;

        //           // // Map the data and add a 'checked' property.
        //           // let LoadOwners = datarecal.data.map(function (iterateBtp) {
        //           //     iterateBtp.checked = false;
        //           //     return iterateBtp;
        //           // });
        //           // const uncheckedItems = datarecal.data.filter(item => item.checked === false);
        //           // Create a model for the owner data and set it to the view.
        //           oModelglAssignOwnerData = new JSONModel(datarecal.data);
        //           oModelglAssignOwnerData.setSizeLimit(500);
        //           that
        //             .getView()
        //             .setModel(
        //               oModelglAssignOwnerData,
        //               "oModelglAssignOwnerData"
        //             );
                  
        //         } else {
        //           // Show information message if there is no carried interest.
        //           MessageBox.information("No owners found");
        //         }
        //       },
        //       error: function (e) {},
        //     });
        //   }
        // }

        // Refresh the main model.
        this.getView().getModel("oModel").refresh();
      },

      /**
       * Loop through data and data2 to filter and set 'checked' property based on matching criteria.
       *
       * @function
       * @private
       * @param {Array} data - The first array to be filtered.
       * @param {Object} data2 - The second array used for comparison.
       * @returns {Array} - The filtered result with 'checked' property.
       */
      onLoop: async function (data, data2) {
        // Use asynchronous function to handle asynchronous behavior.
        let result1 = data.filter(function (iterateOdata) {
          // Initialize 'checked' property as false for each element in data.
          iterateOdata.checked = false;

          // Map through data2 to compare and set 'checked' property.
          return data2.data.map(function (iterateBtp) {
            // Check if both JointVenturePartner and JntOpgAgrmtEquityGrp match between data and data2.
            if (
              (iterateOdata && iterateOdata.JointVenturePartner) ==
                (iterateBtp && iterateBtp.JV_CI_PARTNER) &&
              (iterateOdata && iterateOdata.JntOpgAgrmtEquityGrp) ==
                (iterateBtp && iterateBtp.EQUITY_GROUP_ID)
            ) {
              // Set 'checked' to true if the criteria match.
              iterateOdata.checked = true;
            }
          });
        });

        // Return the filtered result with 'checked' property.
        return result1;
      },

      onLoadAssignOwnersRecal: function () {
        // Disable the "Save Partners" button initially.
        this.byId("savePartners").setEnabled(false);

        // Get references and necessary information.
        var that = this;
        var payOutId = that.globalModel.PayoutProvison;
        var provGroupId = that.globalModel.ProvisionGroupId;
        var companyCodeProvision = this.byId(
          "idcompanyCodeProvision"
        ).getText();

        // Check if a provision group is selected.
        if (!provGroupId == "") {
          var oModelglAssignOwnerData;
          // Get venture ID from the UI.
          var ventureIDProvision = that
            .byId("idventureProvisionGroup")
            .getText();

          // Show busy indicator during data loading.
          BusyIndicator.show(0);

          // Simulate an asynchronous delay before making AJAX requests.
          setTimeout(function () {
            // Hide busy indicator.
            BusyIndicator.hide();

            // Make an AJAX request to get assigned owners data.
            jQuery.ajax({
              type: "GET",
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
              },
              contentType: "application/json",
              url:
                that.URL +
                "/pracomparedowner_cc_2022/" +
                companyCodeProvision +
                "/" +
                ventureIDProvision +
                "/" +
                payOutId +
                "/" +
                provGroupId,
              dataType: "json",
              async: false,
              success: function (datarecal) {
                // // Check if the provision group table is empty.
                // var oTableLength1 = that
                //   .getView()
                //   .getModel("oModelProvisionGroupTableData");
                // if (oTableLength1.oData.data.length == 0) {
                //   data = [];
                // }

                // Update the global model with assigned owners data.
                that.globalModel.ProvisionOwnerData = datarecal;
            // Make a second AJAX request to get additional owner details.
            jQuery.ajax({
              type: "GET",
              contentType: "application/json",
              url:
                that.URL +
                `/jvdisplay?PAYOUT_ID='${payOutId}'&PROVISION_GROUP_ID=%27` +
                provGroupId +
                "%27",
              dataType: "json",
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
              },
              success: async function (datarecal2) {
                that.ownerdata = datarecal2.data
                // // Update global model with the number of assigned owners.
                // that.globalModel.assignownerlen = datarecal2.data.length;
                // let oldownervalue = []
                // datarecal2.data.map(element => {
                //     if (element.JV_CI_PARTNER) {
                //         oldownervalue.push(element.JV_CI_PARTNER);
                //     }   // Map STATUS_CODE values to localized text.

                // })
                // that.oldownervalue = oldownervalue
                // // Check if no provision group is selected or there are no assigned owners.
                // if (!provGroupId || datarecal2.data.length == 0) {
                //     datarecal2 = [];
                // }

                // // Load and combine owner data.
                // let LoadOwners = await that.onLoopRecal(datarecal, datarecal2)
                // // Update global model with combined owner data.
                // that.globalModel.glAssignOwnerData = LoadOwners;
                // Map STATUS_CODE values to localized text.
                datarecal2.data.map((element) => {
                  if (element.JV_CI_PARTNER) {
                    element.JointVenturePartner = element.JV_CI_PARTNER;
                  }
                  if (element.PARTNER_DESCRIPTION) {
                    element.JointVenturePartnerName =
                      element.PARTNER_DESCRIPTION;
                  }
                  if (element.EQUITY_GROUP_ID) {
                    element.JntOpgAgrmtEquityGrp = element.EQUITY_GROUP_ID;
                  }
                  if (element.EQUITY_GROUP_DESCRIPTION) {
                    element.JntOpgAgrmtEquityGrpText =
                      element.EQUITY_GROUP_DESCRIPTION;
                  }
                  if (element.STATUS === "Y") {
                    element.STATUS = true;
                  }
                  element.checked = true;
                });
                // Create a model for the owner data and set it to the view.
                oModelglAssignOwnerData = new JSONModel(datarecal2.data);
                oModelglAssignOwnerData.setSizeLimit(500);
                that
                  .getView()
                  .setModel(oModelglAssignOwnerData, "oModelglAssignOwnerData");
                that.getView().getModel("oModelglAssignOwnerData").refresh();
// Load and combine owner data.
let LoadOwners = await that.onLoop(datarecal, datarecal2);
// Update global model with combined owner data.
that.globalModel.glAssignOwnerData = LoadOwners;
// Sort by JntOpgAgrmtEquityGrp field
LoadOwners.sort((a, b) => {
if (a.JntOpgAgrmtEquityGrp < b.JntOpgAgrmtEquityGrp) return -1;
if (a.JntOpgAgrmtEquityGrp > b.JntOpgAgrmtEquityGrp) return 1;
return 0;
});
                            let oModelglAssignOwnerDataa = new JSONModel(LoadOwners);
                oModelglAssignOwnerDataa.setSizeLimit(500);
                that.getView().setModel(oModelglAssignOwnerDataa, "oModelglAssignOwnerDataa");
                
                // Check the length of the provision assign owners table.
                var oTableLength = that
                  .byId("idProvisionAssignOwnersTable")
                  .getItems().length;

                // Enable or disable the "Get Partners" button based on the table length.
                if (oTableLength === 0 && that.carriedintrest === 0) {
                  that.byId("getPartners").setEnabled(true);
                  that.byId("editpartners").setEnabled(false);
                } else {
                  that.byId("getPartners").setEnabled(false);
                  that.byId("editpartners").setEnabled(true);
                }

                // if (!data.carriedintrest == "") {
                //     that.byId("getPartners").setEnabled(false)
                //   } else {
                //       that.byId("getPartners").setEnabled(true)
                //   }
              },
              error: function (e) {},
            });
          },
          error: function (e) {},
        });
        // Refresh the main model.
        that.getView().getModel("oModel").refresh();
      });
    }
  },

      onLoopRecal: async function (datarecal, datarecal2) {
        // Use asynchronous function to handle asynchronous behavior.
        let result1 = datarecal.data.filter(function (iterateOdata) {
          // Initialize 'checked' property as false for each element in data.
          iterateOdata.checked = false;
          if (datarecal2.length !== 0) {
            return datarecal2.data.map(function (iterateBtp) {
              // Check if both JointVenturePartner and JntOpgAgrmtEquityGrp match between data and data2.
              if (
                (iterateOdata && iterateOdata.JointVenturePartner) ==
                  (iterateBtp && iterateBtp.JV_CI_PARTNER) &&
                (iterateOdata && iterateOdata.JntOpgAgrmtEquityGrp) ==
                  (iterateBtp && iterateBtp.EQUITY_GROUP_ID)
              ) {
                // Set 'checked' to true if the criteria match.
                iterateOdata.checked = true;
              }
            });
          }
        });
        // Return the filtered result with 'checked' property.
        return result1;
      },

      /**
       * Retrieves and displays the provision GL data for the selected provision group.
       *
       * @function
       * @private
       */
      onProvisionGl: function () {
        var that = this;
        var payOutId = that.globalModel.PayoutProvison;
        var provGroupId = that.globalModel.ProvisionGroupId;

        // Check if provision group ID is not empty.
        if (!provGroupId == "") {
          // Disable the "Save" button.
          that.byId("save").setEnabled(false);

          // Make an AJAX request to get provision GL data.
          jQuery.ajax({
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url:
              that.URL +
              `/WBSProHierarchydisplay?PAYOUT_ID='${payOutId}'&PROVISION_GROUP_ID='${provGroupId}'`,
            dataType: "json",
            success: function (data) {
              // Set the provision length in the global model.
              that.globalModel.provisionlen = data.PARENT.length;
              let tempmaxnumber = [];
              const addKeyIfParentIsArray = (obj) => {
                if (Array.isArray(obj)) {
                  obj.forEach((item) => {
                    addKeyIfParentIsArray(item);
                    // obj['NEW_KEY1'] = 'NEW_VALUE1';
                  });
                } else if (typeof obj === "object" && obj !== null) {
                  if (obj["WBSElementHierarchyLevel"]) {
                    tempmaxnumber.push(obj["WBSElementHierarchyLevel"]);
                  }
                  Object.values(obj).forEach((value) => {
                    addKeyIfParentIsArray(value);
                    // obj['NEW_KEY2'] = 'NEW_VALUE2';
                  });
                }
              };
              data["PARENT"].forEach((obj) => {
                addKeyIfParentIsArray(obj);
              });
              let maxNumber = [...new Set(tempmaxnumber)];
              that.WBSElementHierarchyLevel = Math.max(...maxNumber);
              // data.data.map(element => {
              //     if (element.SIGNATORY_PERCENTAGE) {
              //         element.SIGNATORY_PERCENTAGE = Number(element.SIGNATORY_PERCENTAGE).toFixed(6);
              //     } if (element.NON_SIGNATORY_PERCENTAGE) {
              //         element.NON_SIGNATORY_PERCENTAGE = Number(element.NON_SIGNATORY_PERCENTAGE).toFixed(6);
              //     }
              // });

              // Get the length of the provision group table data model.
              var oTableLength1 = that
                .getView()
                .getModel("oModelProvisionGroupTableData");

              // Check if the provision group table data is empty.
              if (oTableLength1.oData.data.length == 0) {
                data = [];
              }

              // Disable the "Get Account" button if there is no provision data.
              that.byId("getacc").setEnabled(false);
              if (data.PARENT.length < 1) {
                that.byId("getacc").setEnabled(true);
              }

              // Map the provision GL data to a specific format in the global model.
              that.byId("save").setEnabled(false);
              // that.globalModel.GLDisplay = data.data.map(element => {
              //     element.ResponsibleCostCenter = element.Fkstl;
              //     element.WBSElement = element.Posid;
              //     element.WBSDescription = element.Post1;
              //     return element
              // });
              that.globalModel.GLDisplay = [];
              // Handling the successful response data
              for (let i = 0; i < data["PARENT"].length; i++) {
                let treetable = data["PARENT"][i];
                //    for (let j = 0; j < treetable.length; j++) {
                that.globalModel.GLDisplay.push(treetable);
                //    }
              }
              that.globalModel.loadprovision1 = that.globalModel.GLDisplay;
              that.globalModel.loadprovisionedit = that.globalModel.GLDisplay;
              that.oWbsProvisionDataInitial = JSON.parse(
                JSON.stringify(that.globalModel.GLDisplay)
              );

              that.getView().getModel("oModel").refresh();

              that.byId("pulldown").setVisible(false);
              if (data.PARENT.length > 0) {
                that.byId("editpartne").setEnabled(true);
              } else {
                that.byId("editpartne").setEnabled(false);
              }
            },
            error: function (e) {},
          });
        }
      },

      /**
       * Handles the logic when the user checks the Signatory and Non-Signatory checkboxes.
       * Retrieves data based on the selected venture and cost center, updating signatory and non-signatory percentages.
       *
       * @function
       * @private
       */
      onChecked: function () {
        // Get cost center data from the global model.
        var ccenter = this.globalModel.LoadCostCenterViewSummaryList_btp_WBS;
        let CostCenter = [];
        ccenter.forEach((element) => {
          let costcenters = element.EXPENSE_COST_CENTER;
          CostCenter.push(costcenters);
        });

        // Convert cost center data to a comma-separated string.
        let costcenter = CostCenter.toString();

        // Get signatory and non-signatory values from the UI.
        var Signatory = this.byId("idSign").getValue();
        var nonSignatory = this.byId("idNonSign").getValue();
        
        //var signatorystring = Signatory.toString();
        // Signatory = Number(signatorystring).toFixed(6);
        // nonSignatory = Number(nonSignatory).toFixed(6);
        var that = this;
        that.Signatory = Signatory,
        that.nonSignatory = nonSignatory
        // Get the venture value from the UI.
        var venture = this.byId("idventureProvisionGroup").getText();
        var companycode = that.byId("idcompanyCodeProvision").getText();

        // Make an AJAX request to fetch data based on the venture and cost center.
        $.ajax({
          url:
            that.URL +
            "/praWBSelementhierarchy?Vname=" +
            venture +
            "&Cost=" +
            costcenter +
            "&compcode=" +
            companycode,
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          dataType: "json",
          contentType: "application/json",
          success: function (data) {
            that.increment = 0;
            that.tempfilterkey = "";
            that.tempInc = 0;
            let tempmaxnumber = [];
            // Update the signatory and non-signatory percentages in the retrieved data.
            // that.globalModel.GLDisplay = data.data.map(element => {
            //     element.SIGNATORY_PERCENTAGE = Signatory;
            //     element.NON_SIGNATORY_PERCENTAGE = nonSignatory;
            //     return element
            // });
            const addKeyIfParentIsArray = (obj, index, tempwbs) => {
              if (Array.isArray(obj)) {
                obj.forEach((item, i) => {
                  if (item.PARENT.length != 0) {
                    if ("PARENT" in item) {
                      item["arrowdown"] = true;
                    } else {
                      item["arrowdown"] = false;
                    }
                    // item["arrowdown"] = true;
                  } else {
                    item["arrowdown"] = false;
                  }
                  addKeyIfParentIsArray(item, i, tempwbs);
                  // obj['NEW_KEY1'] = 'NEW_VALUE1';
                });
              } else if (typeof obj === "object" && obj !== null) {
                // if (Array.isArray(obj.PARENT)) {
                obj["PAYOUT_ID"] = that
                  .byId("idpayoutProvisionGroup")
                  .getText();
                obj["PROVISION_GROUP_ID"] = that.globalModel.ProvisionGroupId;
                obj["SIGNATORY_PERCENTAGE"] = Signatory;
                obj["NON_SIGNATORY_PERCENTAGE"] = nonSignatory;
                obj["EXEMPT"] = false;
                delete obj["JointVentureCostRecoveryCode"];
                delete obj["JointVentureEquityType"];
                delete obj["WBSElementObject"];
                delete obj["JntVntrProjectType"];
                delete obj["JntIntrstBillgClass"];
                delete obj["JntIntrstBillgSubClass"];
                // }
                // if (Array.isArray(obj.PARENT)) {
                //   obj.PARENT.forEach((item, i) => {
                //     addKeyIfParentIsArray(item, i, tempwbs);
                //   });
                //   obj["PARENT_INDEX"] = index;
                //   obj["TEMP_WBSELEMENT"] = tempwbs;
                // }

                if (obj["WBSElementHierarchyLevel"]) {
                  tempmaxnumber.push(obj["WBSElementHierarchyLevel"]);
                }
                Object.values(obj).forEach((value) => {
                  addKeyIfParentIsArray(value, index, tempwbs);
                  // obj['NEW_KEY2'] = 'NEW_VALUE2';
                });
              }
            };
            data["PARENT"].forEach((obj, index) => {
              addKeyIfParentIsArray(obj, index, `${index}`);
            });

            that.globalModel.GLDisplay = [];
            // Handling the successful response data
            for (let i = 0; i < data["PARENT"].length; i++) {
              let treetable = data["PARENT"][i];
              //for (let j = 0; j < treetable.length; j++) {
              // treetable[j].SIGNATORY_PERCENTAGE = Signatory;
              // treetable[j].NON_SIGNATORY_PERCENTAGE = nonSignatory;
              that.globalModel.GLDisplay.push(treetable);
              // }
            }

            function assignTempIndex(obj, prefix) {
              obj.newIndex = prefix;
      
              if (Array.isArray(obj.PARENT)) {
                  obj.PARENT.forEach((child, index) => {
                      assignTempIndex(child, `${prefix},${index}`);
                  });
              }
              return obj;
            }
            let tempIndexAdd = []
            for (let i = 0; i < that.globalModel.GLDisplay.length; i++) {
              // Start with the root object and assign tempindex
              let tempIndex = assignTempIndex(that.globalModel.GLDisplay[i], i);

              tempIndexAdd.push(tempIndex)
            }
            
            that.globalModel.GLDisplay = tempIndexAdd
            that.globalModel.loadprovision1 = that.globalModel.GLDisplay;
            
            //  that.oWbsProvisionDataInitial = JSON.parse(JSON.stringify( that.globalModel.loadprovision1));

            // console.log("Signatory", Signatory, nonSignatory);
            // that.byId("signper").setValue(Signatory);
            // that.byId("nonsignper").setValue(nonSignatory);

            // Update the loadprovision1 property in the global model.
            // that.globalModel.loadprovision1 = that.globalModel.GLDisplay;
            that.getView().getModel("oModel").refresh();
            that.byId("pulldown").setVisible(true);
          },
          error: function (e) {
            console.log("error", e);
          },
        });
      },

      onCheckedEdit: function () {
        // Get cost center data from the global model.
        var ccenter = this.globalModel.LoadCostCenterViewSummaryList_btp_WBS;
        let CostCenter = [];
        ccenter.forEach((element) => {
          let costcenters = element.EXPENSE_COST_CENTER;
          CostCenter.push(costcenters);
        });

        // Convert cost center data to a comma-separated string.
        let costcenter = CostCenter.toString();

        // Get signatory and non-signatory values from the UI.
        var Signatory = this.byId("idSignedit").getValue();
        var nonSignatory = this.byId("idNonSignedit").getValue();
        //var signatorystring = Signatory.toString();
        // Signatory = Number(signatorystring).toFixed(6);
        // nonSignatory = Number(nonSignatory).toFixed(6);
        var that = this;
        // Get the venture value from the UI.
        var venture = this.byId("idventureProvisionGroup").getText();
        var companycode = that.byId("idcompanyCodeProvision").getText();

        // Make an AJAX request to fetch data based on the venture and cost center.
        $.ajax({
          url:
            that.URL +
            "/praWBSelementhierarchy?Vname=" +
            venture +
            "&Cost=" +
            costcenter +
            "&compcode=" +
            companycode,
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          dataType: "json",
          contentType: "application/json",
          success: function (data) {
            that.increment = 0;
            that.tempfilterkey = "";
            that.tempInc = 0;
            let tempmaxnumber = [];
            
            const addKeyIfParentIsArray = (obj, index, tempwbs) => {
              if (Array.isArray(obj)) {
                obj.forEach((item, i) => {
                  if (item.PARENT.length != 0) {
                    if ("PARENT" in item) {
                      item["arrowdown"] = true;
                    } else {
                      item["arrowdown"] = false;
                    }
                    
                  } else {
                    item["arrowdown"] = false;
                  }
                  addKeyIfParentIsArray(item, i, tempwbs);
                });
              } else if (typeof obj === "object" && obj !== null) {
                // if (Array.isArray(obj.PARENT)) {
                obj["PAYOUT_ID"] = that
                  .byId("idpayoutProvisionGroup")
                  .getText();
                obj["PROVISION_GROUP_ID"] = that.globalModel.ProvisionGroupId;
                obj["SIGNATORY_PERCENTAGE"] = Signatory;
                obj["NON_SIGNATORY_PERCENTAGE"] = nonSignatory;
                obj["EXEMPT"] = false;
                delete obj["JointVentureCostRecoveryCode"];
                delete obj["JointVentureEquityType"];
                delete obj["WBSElementObject"];
                delete obj["JntVntrProjectType"];
                delete obj["JntIntrstBillgClass"];
                delete obj["JntIntrstBillgSubClass"];
                // }
                // if (Array.isArray(obj.PARENT)) {
                //   obj.PARENT.forEach((item, i) => {
                //     addKeyIfParentIsArray(item, i, tempwbs);
                //   });
                //   obj["PARENT_INDEX"] = index;
                //   obj["TEMP_WBSELEMENT"] = tempwbs;
                // }

                if (obj["WBSElementHierarchyLevel"]) {
                  tempmaxnumber.push(obj["WBSElementHierarchyLevel"]);
                }
                Object.values(obj).forEach((value) => {
                  addKeyIfParentIsArray(value, index, tempwbs);
                  // obj['NEW_KEY2'] = 'NEW_VALUE2';
                });
              }
            };
            data["PARENT"].forEach((obj, index) => {
              addKeyIfParentIsArray(obj, index, `${index}`);
            });

            that.globalModel.GLDisplay = [];
            // Handling the successful response data
            for (let i = 0; i < data["PARENT"].length; i++) {
              let treetable = data["PARENT"][i];
              that.globalModel.GLDisplay.push(treetable);
        
            }

            function assignTempIndex(obj, prefix) {
              obj.newIndex = prefix;
      
              if (Array.isArray(obj.PARENT)) {
                  obj.PARENT.forEach((child, index) => {
                      assignTempIndex(child, `${prefix},${index}`);
                  });
              }
              return obj;
            }
            let tempIndexAdd = []
            for (let i = 0; i < that.globalModel.GLDisplay.length; i++) {
              // Start with the root object and assign tempindex
              let tempIndex = assignTempIndex(that.globalModel.GLDisplay[i], i);

              tempIndexAdd.push(tempIndex)
            }
            
            that.globalModel.GLDisplay = tempIndexAdd
            that.globalModel.loadprovisionedit = that.globalModel.GLDisplay;
            
            that.getView().getModel("oModel").refresh();
            that.byId("pulldownedit").setVisible(true);
          },
          error: function (e) {
            console.log("error", e);
          },
        });
      },

      // onpressschild: function(oControlEvent){
      //     console.log("oControlEvent", oControlEvent);
      //     var parent = oControlEvent.getParameters().rowContext.getPath();
      //     if (parent == "/loadprovision1/0") {
      //         alert("/loadprovision1/0")
      //     }
      //     if (parent == "/loadprovision1/0/PARENT/0") {
      //         console.log("/loadprovision1/0/PARENT/0");
      //     }
      // },

      /**
       * Closes and destroys the provision group add dialog.
       * Sets the provision group add dialog reference to undefined.
       *
       * @function
       * @private
       */
      onCloseProvisionGroupIDAdd: function () {
        // Close and destroy the provision group add dialog.
        this.byId("wbs_provision_group_add").destroy();

        // Set the provision group add dialog reference to undefined.
        this.pErrorLogPopover = undefined;
      },

      /**
       * Cancels the applied filters on provision data.
       * Restores the original provision data and hides any visible buttons.
       * Clears the values in the Signatory and Non-Signatory input fields.
       *
       * @function
       * @private
       */
      onCancelFilterProvision: function () {
        // Reference to the current instance (controller).
        var that = this;

        // Restore the original provision data.
        that.globalModel.loadprovision1 = that.globalModel.GroupFilter;
        // that.oWbsProvisionDataInitial = JSON.parse(JSON.stringify( that.globalModel.loadprovision1));

        // Hide Signatory and Non-Signatory buttons if visible.
        var hidetBtn = that.byId("override");
        if (hidetBtn.getVisible()) {
          hidetBtn.setVisible(false);
        }
        var hidetBtn1 = that.byId("idNonSign");
        if (hidetBtn1.getVisible()) {
          hidetBtn1.setVisible(false);
        }
        var hidetBtn2 = that.byId("idSign");
        if (hidetBtn2.getVisible()) {
          hidetBtn2.setVisible(false);
        }
        var hidetBtn3 = that.byId("idNonSign1");
        if (hidetBtn3.getVisible()) {
          hidetBtn3.setVisible(false);
        }
        var hidetBtn4 = that.byId("idSign1");
        if (hidetBtn4.getVisible()) {
          hidetBtn4.setVisible(false);
        }

        // Clear the values in Signatory and Non-Signatory input fields.
        that.byId("idSign").setValue("");
        that.byId("idNonSign").setValue();

        // Refresh the model.
        that.getView().getModel("oModel").refresh();
      },

      /**
       * Handles the deletion of a provision group provision.
       * Displays a confirmation dialog before proceeding with the deletion.
       * Refreshes data models after successful deletion.
       *
       * @function
       * @private
       */
      onDeleteProvisionGroupProvision: function () {
        // Resource bundle texts
        var sTextDeleteWarn = this.oResourceBundle.getText("DeleteWarn");
        var sTextDeleteConfirm = this.oResourceBundle.getText("DeleteConfirm");

        // Check if there are no assigned owners and provisions
        if (
          (this.globalModel.assignownerlen === 0 &&
            this.globalModel.provisionlen === 0 &&
            this.monthlylen == 0 &&
            this.recal == "false") ||
          this.recal == "true" ||
          this.recal == "Egvalidation"
        ) {
          var that = this;
          var payOutId = that.globalModel.PayoutProvison;
          var provGroupId = that.globalModel.ProvisionGroupId;

          // Show confirmation dialog
          sap.m.MessageBox.show(
            sTextDeleteConfirm,
            sap.m.MessageBox.Icon.QUESTION,
            "Confirmation",
            [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
            function (oAction) {
              if (oAction === sap.m.MessageBox.Action.YES) {
                // Perform deletion on YES action
                jQuery.ajax({
                  type: "DELETE",
                  headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                  },
                  contentType: "application/json",
                  url:
                    that.URL +
                    `/provisiondelete/${that.globalModel.userinfoo}?PAYOUT_ID=` +
                    payOutId +
                    `&PROVISION_GROUP_ID=` +
                    provGroupId,
                  dataType: "json",
                  success: function (data) {
                    that.gotofinal = "provisiondelete"
                    // Refresh data models after successful deletion
                    that.onLoadPayoutProvisionGroupID();
                    that.onProvisionGl();
                    that.onLoadAssignOwners();
                    that.getView().getModel("oModel").refresh();

                    let oPayLoad = {
                      sMode: "DELETE",
                      sDescription: `Provision Group ID ${provGroupId} for Payout ID ${payOutId} has been deleted`,
                      sOldValue: provGroupId,
                      sNewValue: "N/A",
                    };

                    that.onPostAuditLogs(oPayLoad);
                  },
                });
              }
            }
          );
        } else {
          // Display warning if there are assigned owners or provisions
          MessageBox.warning(sTextDeleteWarn);
        }
      },

      /**
       * Handles the press event of a radio button.
       * Shows or hides a specific control based on the radio button's selection.
       *
       * @function
       * @param {sap.ui.base.Event} oEvent - The event object.
       * @private
       */
      onpressradio: function (oEvent) {
        // Get the selection state of the radio button
        this.checkbox = oEvent.getParameters().selected;

        // Check if the radio button is selected
        if (this.checkbox === true) {
          // Show the "CarriedInterest" control
          this.byId("CarriedInterest").setVisible(true);
        } else {
          // Hide the "CarriedInterest" control
          this.byId("CarriedInterest").setVisible(false);
        }
      },

      onPostAuditLogs: function (oPayLoad) {
        var that = this;
        let postauditlogs = [
          {
            CREATED_BY: that.globalModel.userinfoo,
            REQUEST_MODE: oPayLoad.sMode,
            DESCRIPTION: oPayLoad.sDescription,
            OLD_VALUE: oPayLoad.sOldValue,
            NEW_VALUE: oPayLoad.sNewValue,
          },
        ];

        $.ajax({
          url: that.URL + "/postAuditLogs",
          type: "POST",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json; charset=utf-8",
          dataType: "json",
          data: JSON.stringify(postauditlogs),
          success: function (response) {
            //  console.log("response", response);
          },
          error: function (e) {
            // console.log("e", e);
            // console.log("e.res", e.responseText);
            MessageBox.error(e.responseText);
          },
        });
      },

      onLoadWorkflow: function () {
        let that = this;
        // Display a busy indicator to indicate loading
        BusyIndicator.show(0);

        // Asynchronous function to fetch data
        setTimeout(function () {
          // Hide the busy indicator
          BusyIndicator.hide();
          jQuery.ajax({
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url: that.URL + "/workflow_list",
            dataType: "json",
            async: false,
            success: function (data) {
              // BusyIndicator.hide();
              data.map((element) => {
                if (element.NAME) {
                }
              });
              let oModelGetMailFlow = new JSONModel(data);
              that.getView().setModel(oModelGetMailFlow, "oModelGetMailFlow");
            },
            error: function (e) {
              // BusyIndicator.hide();
              console.log("error", e);
            },
          });
        });
      },

      // onchildopen: function(){

      //     let id = this.byId("nonsignper").sId;
      // 	let newString = id.replace("container-payoutdev---wbs_provision_page--", "");
      // 	console.log(newString);
      // }

      generateAuditLogsOld: function (payload) {
        const auditLogs = [];
        var that = this;
        function createLog(entry, parentIndex = 0) {
          const {
            WBSElementInternalID,
            WBSElement,
            WBSDescription,
            PAYOUT_ID,
            PROVISION_GROUP_ID,
            SIGNATORY_PERCENTAGE,
            NON_SIGNATORY_PERCENTAGE,
            EXEMPT,
            PARENT,
          } = entry;

          // Create a log entry for the current WBS element
          const logEntry = {
            CREATED_BY: that.globalModel.userinfoo,
            REQUEST_MODE: "NEW",
            DESCRIPTION: `For WBS Element: ${WBSElement} (${WBSDescription}) with Payout ID: ${PAYOUT_ID} and Provision Group ID: ${PROVISION_GROUP_ID}, WBS Provision details have been created.`,
            OLD_VALUE: `N/A`,
            NEW_VALUE: EXEMPT
              ? `EXEMPT=YES`
              : `Sign Percentage=${SIGNATORY_PERCENTAGE}, Non-Sign Percentage=${NON_SIGNATORY_PERCENTAGE}, Exempt=No`,
          };

          auditLogs.push(logEntry);

          // Recursively create logs for parent and child elements
          if (PARENT && PARENT.length > 0) {
            PARENT.forEach((child) => {
              createLog(child, parentIndex);
            });
          }
        }

        // Start creating logs from the root elements
        payload.forEach((entry) => {
          if (entry.WBSElementInternalID) {
            createLog(entry);
          }
        });

        return auditLogs;
      },
      generateAuditLogs: function (payload) {
        const auditLogs = [];
        var that = this;

        function createLog(entry) {
          const {
            WBSElementInternalID,
            WBSElement,
            WBSDescription,
            PAYOUT_ID,
            PROVISION_GROUP_ID,
            SIGNATORY_PERCENTAGE,
            NON_SIGNATORY_PERCENTAGE,
            EXEMPT,
            ResponsibleCostCenter,
            PARENT,
          } = entry;

          // Determine if it's a new entry or has a cost center only
          const isWbsElementEmpty =
            !WBSElementInternalID || WBSElementInternalID.trim() === "";
          const description = isWbsElementEmpty
            ? ` WBS Provision details have been created for Cost Center ${ResponsibleCostCenter}, Provision Group ID ${PROVISION_GROUP_ID}, Payout ID ${PAYOUT_ID}`
            : `WBS Provision details have been created for WBS Element ${WBSElement} (${WBSDescription}), Provision Group ID ${PROVISION_GROUP_ID}, Payout ID ${PAYOUT_ID}`;

          // Create a log entry
          const logEntry = {
            CREATED_BY: that.globalModel.userinfoo,
            REQUEST_MODE: "NEW",
            DESCRIPTION: description,
            OLD_VALUE: `N/A`,
            NEW_VALUE: EXEMPT
              ? `EXEMPT=YES`
              : `Sig %=${SIGNATORY_PERCENTAGE}, Non-Sig %=${NON_SIGNATORY_PERCENTAGE}, Exp.=NO`,
          };

          auditLogs.push(logEntry);

          // Recursively create logs for parent elements
          if (PARENT && PARENT.length > 0) {
            PARENT.forEach((child) => createLog(child));
          }
        }

        // Start creating logs from the payload
        payload.forEach((entry) => {
          createLog(entry);
        });

        return auditLogs;
      },

      onPostAuditLogsWBSProvision: function (oPayLoad) {
        var that = this;

        $.ajax({
          url: that.URL + "/postAuditLogs",
          type: "POST",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json; charset=utf-8",
          dataType: "json",
          data: JSON.stringify(oPayLoad),
          success: function (response) {
            //  console.log("response", response);
          },
          error: function (e) {
            // console.log("e", e);
            console.log("e.res", e.responseText);
            // MessageBox.error(e.responseText);
          },
        });
      },
      generateAuditLogsEditWbsProvision: function (oPayLoad) {
        const auditLogs = [];
        var that = this;
        function createLogEntry(oldData, newData) {
          // Construct old and new value strings based on the presence of WBSElementInternalID
          const oldValueString = oldData.EXEMPT
            ? `EXEMPT=YES`
            : `Sig %=${oldData.SIGNATORY_PERCENTAGE}, Non-Sig %=${oldData.NON_SIGNATORY_PERCENTAGE}, Exp.=No`;

          const newValueString = newData.EXEMPT
            ? `EXEMPT=YES`
            : `Sig %=${newData.SIGNATORY_PERCENTAGE}, Non-Sig %=${newData.NON_SIGNATORY_PERCENTAGE}, Exp.=No`;

          const description = newData.WBSElement
            ? `WBS Provision details have been updated for WBS Element ${newData.WBSElement} (${newData.WBSDescription}), Provision Group ID ${newData.PROVISION_GROUP_ID}, Payout ID ${newData.PAYOUT_ID}`
            : `WBS Provision details have been updated for Cost Center: ${newData.ResponsibleCostCenter}, Provision Group ID ${newData.PROVISION_GROUP_ID}, Payout ID ${newData.PAYOUT_ID}`;

          if (oldValueString !== newValueString) {
            return {
              CREATED_BY: that.globalModel.userinfoo,
              REQUEST_MODE: "UPDATE",
              DESCRIPTION: description,
              OLD_VALUE: oldValueString,
              NEW_VALUE: newValueString,
            };
          }
          return null; // Return null if no changes
        }

        function buildDataMap(dataArray) {
          const dataMap = new Map();
          dataArray.forEach((data) => {
            if (data.WBSElementInternalID) {
              dataMap.set(data.WBSElementInternalID, data);
            }
            // Flatten children into the map as well
            if (data.PARENT && data.PARENT.length > 0) {
              data.PARENT.forEach((child) =>
                dataMap.set(child.WBSElementInternalID, child)
              );
            }
          });
          return dataMap;
        }

        function findOldDataByCostCenter(oldDataArray, newData) {
          // Fallback to comparing by cost center if WBSElementInternalID is missing
          return oldDataArray.find(
            (data) =>
              !data.WBSElementInternalID &&
              data.ResponsibleCostCenter === newData.ResponsibleCostCenter
          );
        }

        function compareAndLog(oldDataMap, oldDataArray, newData, logs = []) {
          let oldData = oldDataMap.get(newData.WBSElementInternalID);

          if (!oldData) {
            // Fallback to comparing by other fields if WBSElementInternalID is missing
            if (!newData.WBSElementInternalID) {
              oldData = findOldDataByCostCenter(oldDataArray, newData);
            }
          }

          if (oldData) {
            // Create log entry if there are changes
            const logEntry = createLogEntry(oldData, newData);
            if (logEntry) {
              logs.push(logEntry);
            }

            // Recursively compare child elements if available
            if (newData.PARENT && newData.PARENT.length > 0) {
              const oldChildren = oldData.PARENT || [];
              const newChildren = newData.PARENT || [];

              // Build a map of old children for quick lookup
              const oldChildMap = buildDataMap(oldChildren);

              // Compare each new child with the corresponding old child
              newChildren.forEach((newChild) => {
                const oldChild = oldChildMap.get(newChild.WBSElementInternalID);
                if (oldChild) {
                  compareAndLog(oldChildMap, oldChildren, newChild, logs);
                }
              });
            }
          }

          return logs;
        }

        // Example usage with your provided data
        const oldDataArray = that.oWbsProvisionDataInitial; // Old data
        const newDataArray = oPayLoad; // New data, or that.globalModel.loadprovision1 if needed

        // Build maps for quick lookup based on WBSElementInternalID
        const oldDataMap = buildDataMap(oldDataArray);

        // Compare and log differences for each new data entry
        let logs = [];
        newDataArray.forEach((newData) => {
          logs = logs.concat(compareAndLog(oldDataMap, oldDataArray, newData));
        });

        return logs;
      },

      onDialogNextButton: function () {
        // Initialize wizard related variables
        //  this._oWizard = this.byId("CreateProductWizard");
        this._iSelectedStepIndex = 0;
        //  this._oSelectedStep = this._oWizard.getSteps()[this._iSelectedStepIndex];
        this._iSelectedStepIndex = this._oWizard
          .getSteps()
          .indexOf(this._oWizard._getCurrentStepInstance()); //this._oWizard.getSteps().indexOf(this._oSelectedStep);
        var oNextStep = this._oWizard.getSteps()[this._iSelectedStepIndex + 1];

        if (this._oSelectedStep && !this._oSelectedStep.bLast) {
          this._oWizard.goToStep(oNextStep, true);
        } else {
          this._oWizard.nextStep();
        }
        // setTimeout(()=> {
        //     this.getView().byId("finish").setEnabled(true);
        // },1000);
        this._iSelectedStepIndex++;
        this._oSelectedStep = oNextStep;
        // this.getView().byId("final").setVisible(true);
      },

      onPressFinalRecap: function(){
        let that=this;
        if (that.gotofinal !== "nochanges") {
          that.onPressFinalRecapload();
        } else {
          // Show confirmation dialog
          sap.m.MessageBox.show("Have you verified and saved your updates ?",
            sap.m.MessageBox.Icon.QUESTION,
            "Confirmation",
            [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
            function (oAction) {
              if (oAction === sap.m.MessageBox.Action.YES) {
                that.onPressFinalRecapload();
              }
            }
          );
      }
      },

      onPressFinalRecapload: function() {
        let that = this;
      
        that.provisiondata.sort((a, b) => b.PROVISION_GROUP_ID - a.PROVISION_GROUP_ID);
        let prov = that.provisiondata[0].PROVISION_GROUP_ID;
        BusyIndicator.show(0);
        // Make an AJAX request to fetch cost center data for the specified payout ID
        $.ajax({
          url: that.URL + `/jvdisplay?PAYOUT_ID=${that.payoutID}&PROVISION_GROUP_ID=${prov}`,
          type: 'GET',
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
          },
          dataType: "json",
          success: function(jvdata) {
            that.jvlength = jvdata.data.length;
            $.ajax({
              url: that.URL + `/WBSProHierarchydisplay?PAYOUT_ID=${that.payoutID}&PROVISION_GROUP_ID=${prov}`,
              type: 'GET',
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
              },
              dataType: "json",
              success: function(wbspro) {
                BusyIndicator.hide();
                that.wbsprolen = wbspro.PARENT.length;
      
                if (that.jvlength == 0 || that.wbsprolen == 0) {
                  MessageBox.warning("Please save all tables")
                } else {
                  
                  if (that.globalModel.reason == "Provision Group Correction" && that.enddatedialog == "open") {
                    // Display confirmation dialog
                    sap.m.MessageBox.show("Please select the End date",
                      sap.m.MessageBox.Icon.QUESTION,
                      "Confirmation",
                      [sap.m.MessageBox.Action.OK],
                      function(oAction) {
                        if (oAction === sap.m.MessageBox.Action.OK) {
      
                          // Create a new Dialog
                          var oDialog = new Dialog({
                            title: "Select the End Date",
                            content: [
                              new DatePicker({
                                value: {
                                  path: "/selectedDate",
                                  type: "sap.ui.model.type.Date",
                                  formatOptions: {
                                    pattern: 'MM/yyyy'
                                  }
                                }
                              })
                            ],
                            beginButton: new Button({
                              text: "OK",
                              press: function() {
                                var oDatePicker = oDialog.getContent()[0];
                                // var sSelectedDate = oDatePicker.getDateValue();
                                // Input date in the format "Jan 8, 2025"
                                const inputDate = oDatePicker.getDateValue();;
      
                                // Parse the input date into a Date object
                                const dateObj = new Date(inputDate);
      
                                // Extract day, month, and year
                                const year = dateObj.getFullYear();
                                const month = String(dateObj.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed, so add 1
                                const day = String(dateObj.getDate()).padStart(2, "0");
      
                                // Format the date as "MM/DD/YYYY"
                                const formattedDate = `${year}-${month}`;
                                that.globalModel.month = formattedDate;
                                that.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
                                that.getOwnerComponent().getRouter().navTo("RouteRecalculationProcess");
                                // this.onDialogNextButton();
                                that.globalModel.recalnav = true;
                                that.globalModel.cancelflag = "true";
                                oDialog.close();
                              }
                            }),
                            endButton: new Button({
                              text: "Cancel",
                              press: function() {
                                oDialog.close();
                              }
                            })
                          });
      
                          // Open the dialog
                          oDialog.open();
                        }
                      });
                  } else {
                    that.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
                                that.getOwnerComponent().getRouter().navTo("RouteRecalculationProcess");
                                // this.onDialogNextButton();
                                that.globalModel.recalnav = true;
                                that.globalModel.cancelflag = "true";
                  }
                }
              },
              error: function(e) {
                // Handle error if needed
                BusyIndicator.hide();
              }
            });
          },
          error: function(e) {
            console.log("error", e);
            BusyIndicator.hide();
          }
        });
      
      },

      onPressCancel: function(){
        let that=this;
        // Show confirmation dialog
        sap.m.MessageBox.show("Are you sure you want to cancel recalculation process ?",
          sap.m.MessageBox.Icon.QUESTION,
          "Confirmation",
          [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
          function (oAction) {
            if (oAction === sap.m.MessageBox.Action.YES) {
        BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
                // Perform AJAX request to retrieve payout status data
                $.ajax({
                    url: that.URL + `/recalcenter`,
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    dataType: "json",
                    async: false,
                    contentType: 'application/json',
                    success: function (data) {
                        console.log("data", data);
                        that.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
                        that.getOwnerComponent().getRouter().navTo("RouteRecalculationProcess");
                    },
                    error: function (e) {
                        console.log("error", e);
                        
                    }
                });
            });
          }
        }
      );
      },

      onPressMonthlyProcess: function () {
        var oNextUIState = "OneColumn";
          this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcessSelection", { layout: oNextUIState });
        // this.globalModel.recalnav=true;
        // this.globalModel.cancelflag = "true"
      },

      getViewSettingsDialog: function (sDialogFragmentName) {
        var pDialog = this._mViewSettingsDialogs[sDialogFragmentName];

        if (!pDialog) {
          pDialog = Fragment.load({
            id: this.getView().getId(),
            name: sDialogFragmentName,
            controller: this,
          }).then(function (oDialog) {
            if (Device.system.desktop) {
              oDialog.addStyleClass("sapUiSizeCompact");
            }
            return oDialog;
          });
          this._mViewSettingsDialogs[sDialogFragmentName] = pDialog;
        }
        return pDialog;
      },

      handleGroupButtonPressed: function () {
        this.getViewSettingsDialog("payoutdev.fragments.OwnerGroupDialog").then(
          function (oViewSettingsDialog) {
            oViewSettingsDialog.open();
          }
        );
      },

      handleGroupDialogConfirm: function (oEvent) {
        var oTable = this.byId("idProvisionAssignOwnersTable"),
          mParams = oEvent.getParameters(),
          oBinding = oTable.getBinding("items"),
          sPath,
          bDescending,
          vGroup,
          aGroups = [];

        // Define the group functions
        var mGroupFunctions = {
          JointVenturePartner: function (oContext) {
            // Change key to JointVenturePartner
            var name = oContext.getProperty("JointVenturePartner");
            return {
              key: name,
              text: name,
            };
          },
          JntOpgAgrmtEquityGrp: function (oContext) {
            // Change key to JntOpgAgrmtEquityGrp
            var name = oContext.getProperty("JntOpgAgrmtEquityGrp");
            return {
              key: name,
              text: name,
            };
          },
        };

        // Use the group functions for sorting
        if (mParams.groupItem) {
          sPath = mParams.groupItem.getKey();
          bDescending = mParams.groupDescending;
          vGroup = mGroupFunctions[sPath]; // Use the updated key

          // If the group function exists, apply the sorting
          if (vGroup) {
            aGroups.push(new Sorter(sPath, bDescending, vGroup));
            oBinding.sort(aGroups);
          } else {
            console.warn("No group function found for path:", sPath);
          }
        } else if (this.groupReset) {
          oBinding.sort();
          this.groupReset = false;
        }
      },

      resetGroupDialog: function (oEvent) {
        this.groupReset = true;
      },
    });
  }
);
