sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/BusyIndicator",
    "sap/ui/core/library",
    "payoutdev/model/formatter",
    "sap/m/MessageBox",
    "sap/ui/core/Fragment",
  ],
  function (
    Controller,
    JSONModel,
    BusyIndicator,
    coreLibrary,
    formatter,
    MessageBox,
    Fragment
  ) {
    "use strict";
    var ValueState = coreLibrary.ValueState;
    return Controller.extend("payoutdev.controller.Approval", {
      formatter: formatter,
      /**
       * Initializes the component.
       *
       * @function
       * @private
       */
      onInit: function () {
        // Store reference to 'this' for use in callback functions
        var that = this;

        // Get the resource bundle for internationalization
        that.oResourceBundle = that
          .getOwnerComponent()
          .getModel("i18n")
          .getResourceBundle();

        // Set up a global model and attach it to the view
        this.globalModel = this.getOwnerComponent().getModel("globalModel");
        var oModel = new JSONModel(this.globalModel);
        oModel.setSizeLimit(500);
        this.getView().setModel(oModel, "oModel");

        // Set the URL from the global model
        that.URL = that.globalModel.URL;

        // Retrieve the Owner Component and Router
        that.oOwnerComponent = that.getOwnerComponent();
        that.oRouter =
          sap.ui.core.UIComponent.getRouterFor(that).getRoute("RouteApproval");

        // Attach a matched event handler to the router
        that.oRouter.attachMatched(that.onRouteMatched, that);

        // Get the current URL from the address bar
        // const url = window.location.href;

        // // Create a new URL object
        // const urlObject = new URL(url);
        // // Get the hash part of the URL
        // const hash = urlObject.hash;
        // // Remove the leading '#' from the hash
        // const selection = hash.split("/");
        // console.log("selection", selection[selection.length-1]);
        // Split by '/' to get the individual parts
        // const parts = selection.split("/").filter(part => part); // Filter to remove any empty strings

        // console.log(parts[1]); // Output: ["Approval", "10005"]

        that.onLoadLogs();
      },

      onCancelReject: function () {
        // Destroy the dialog fragment
        this.byId("RejectReasons").destroy();
        // Reset the popover dialog
        this.pErrorLogPopover = undefined;
      },

      onPressReject: function () {
        var oView = this.getView();
        var that = this;
        if (!that.pErrorLogPopover) {
          // Load the fragment for importing data
          that.pErrorLogPopover = Fragment.load({
            id: oView.getId(),
            name: "payoutdev.view.reject",
            controller: that,
          }).then(function (oDialog) {
            oView.addDependent(oDialog);
            return oDialog;
          });
        }
        // Open the dialog fragment
        that.pErrorLogPopover.then(function (oDialog) {
          oDialog.open();
        });

        let ID = that.ID;
        BusyIndicator.show(0);
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url: that.URL + `/getwfapprovallist/?PRIMARY_ID=[${ID}]`,
          dataType: "json",
          async: false,
          success: function (data) {
            data.data.map((element) => {
              if (element.APPROVAL_STATUS == null) {
                element.APPROVAL_STATUS = "Review Pending";
              }
            });
            BusyIndicator.hide();
            
            var Pending = data.data.filter(
              (item) =>
                (item.APPROVAL_STATUS === "Active" ||
                  item.APPROVAL_STATUS === "Review Pending") &&
                (item.APPROVAL_BY === "" || item.APPROVAL_BY === null)
            );
            that.byId("pending").setCount(Pending.length);
            // that.byId("approvalreject").setRowActionCount(Pending.length)
            // var paidOut = data.data.filter(item => item.APPROVAL_STATUS === "Paid out");
            // 		that.byId("approved").setCount(paidOut.length)
            // var oModelReject = new JSONModel(Reject);
            // that.getView().setModel(oModelReject, "oModelReject");
            var oModelPendingReject = new JSONModel(Pending);
            that.getView().setModel(oModelPendingReject, "oModelPendingReject");
            //console.log("oModelPending", oModelPending);
            // var oModelApprove = new JSONModel(paidOut);
            // that.getView().setModel(oModelApprove, "oModelApprove");
          },
          error: function (e) {
            BusyIndicator.hide();
            console.log("error", e);
          },
        });
      },

      onRefresh: function () {
        this.onLoadLogs();
      },

      onpresscellclick: function (oEvent) {
        // Check if any row is selected
        if (oEvent.getSource().getSelectedIndices().length === 0) {
          // If no row is selected, hide the "Next" button
          this.getView().byId("approve").setVisible(false);
          //this.getView().byId("reject").setVisible(false);
        } else {
          // If at least one row is selected, show the "Next" button
          //	this.getView().byId("reject").setVisible(true);
          this.getView().byId("approve").setVisible(true);
        }

        //Example code to retrieve selected data from the table
        var oTable = this.byId("approval");
        var aItems = oTable.getSelectedIndices();
        let IDs = [];
        for (var i = 0; i < aItems.length; i++) {
          var oTableContext = oTable.getContextByIndex(aItems[i]).getProperty();
          //console.log("oTableContext", oTableContext);
          var ids = oTableContext.ID;
          IDs.push(ids);
        }
        this.ID = IDs;
      },

      onPressApprove: function () {
        let that = this;

        let table = that.byId("approval");
        let selectedIndices = table.getSelectedIndices();
        let payoutids = [];
        let approval_list = [];
        let pay_id = [];
        let selectedIds = [];
        let maxmonth = "";
        let minmonth = "";
        let oSelectedMonths = [];
        // Get the model
        var oModel = this.getView().getModel("oModelPending");

        // Get the data (groups)
        var aGroups = oModel.getData();

        const selectedPayouts = aGroups.filter((payout) => payout.PAYOUT_ID);
        //   console.log("selectedPayouts", selectedPayouts);

        const payoutWithMinPeriod = selectedPayouts.reduce((min, payout) => {
          return new Date(payout.PERIOD.split("/").reverse().join("/")) <
            new Date(min.PERIOD.split("/").reverse().join("/"))
            ? payout
            : min;
        });
        minmonth = payoutWithMinPeriod.PERIOD;

        for (let i = 0; i < selectedIndices.length; i++) {
          // Get the context path of the selected row
          let context = table.getContextByIndex(selectedIndices[i]);
          let data = context.getObject();

          // Assuming the data structure has 'ID' and 'PROCESS_ID' properties
          const ids = data.ID;
          selectedIds.push(ids);
          const processid = data.PROCESS_ID;
          let payoutID = data.PAYOUT_ID;
          that.payid = data.PAYOUT_ID;
          let period = data.PERIOD;
          // console.log("payoutID", payoutID);
          // console.log("Current Date", period);
          maxmonth = period;
          that.processid = processid;

          pay_id.push(payoutID);

          // approval_list.push({
          //   id: parseInt(ids),
          //   status: true,
          //   process_id: processid,
          // });
        }
        // payoutids = payoutids.flat();
        // console.log("approval_list", approval_list);

        // console.log("payoutids", payoutids);

        // if (payoutids.length > 0) {
        //   let message = "";

        //   payoutids.forEach((payoutId) => {
        //     message += `Payout ID ${payoutId.PAYOUT_ID} cannot be approved until the following previous months marked for 'Further Review' are resolved:Other selected payouts have been approved.\n`;
        //   });

        //   MessageBox.warning(message, {
        //     title: "Warning",
        //     actions: [MessageBox.Action.OK],
        //     emphasizedAction: MessageBox.Action.OK,
        //   });
        // }
        // console.log("pay_id", pay_id);
        let uniquePayoutIds = [...new Set(pay_id)];
        const allmonths = that.fillMonths(minmonth, maxmonth);

        let rejectedpayout = [];
        let eligliblepayout = [];
        let finalpayoutid = [];
        for (let i = 0; i < uniquePayoutIds.length; i++) {
          let getpayoutmonths = selectedPayouts.filter(
            (item) => item.PAYOUT_ID == uniquePayoutIds[i]
          );

          for (let j = 0; j < allmonths.length; j++) {
            let tempdata = getpayoutmonths.filter(
              (item) => item.PERIOD == allmonths[j]
            );
            if (tempdata.length > 0) {
              //   let bIsSelectedMonth = jQuery.grep(selectedIds, function (item) {
              //     return item === tempdata[0].PERIOD;
              // })

              // if(tempdata[0].PAYOUT_CURRENT_BALANCE <= 0 && bIsSelectedMonth.length === 0) {
              if (tempdata[0].PAYOUT_CURRENT_BALANCE <= 0) {
                rejectedpayout.push({
                  id: tempdata[0].ID,
                  process_id: tempdata[0].PROCESS_ID,
                  status: false,
                  payoutid: tempdata[0].PAYOUT_ID,
                  month: tempdata[0].PERIOD,
                });

                // break;
              } else {
                eligliblepayout.push({
                  id: tempdata[0].ID,
                  process_id: tempdata[0].PROCESS_ID,
                  status: true,
                  payoutid: tempdata[0].PAYOUT_ID,
                });
              }
            }
          }
        }

        let selectedids = selectedIds;

        let finaleligiblepayout = [];
        for (var i = 0; i < selectedids.length; i++) {
          let tempdata = eligliblepayout.filter((x) => x.id == selectedids[i]);
          if (tempdata.length > 0) {
            finaleligiblepayout.push(tempdata[0]);
            finalpayoutid.push(tempdata[0].payoutid);
          }
        }
        let newrejectedlist = [];
        let temppayoutid = [...new Set(rejectedpayout.map((x) => x.payoutid))];
for (let i = 0; i < temppayoutid.length; i++) {
    let tempdata = rejectedpayout.filter((x) => x.payoutid == temppayoutid[i]);
    if (tempdata.length > 1) {
      newrejectedlist.push(tempdata[0])
    } else {
      tempdata[0]["status"] = true;
            finaleligiblepayout.push(tempdata[0]);
            finalpayoutid.push(tempdata[0].payoutid);
    }
  
}

        finalpayoutid = [...new Set(finalpayoutid)];

        let output = {
          // "process_id": that.processid,
          approval_list: finaleligiblepayout,
          status_type: "approve",
          payout_ids: finalpayoutid,
          approval_by: that.globalModel.userinfoo,
        };

        if (newrejectedlist.length > 0) {
          let message = "";
          newrejectedlist.forEach((payoutId) => {
            message += `Payout ID ${payoutId.payoutid} cannot be approved until the following previous months ${payoutId.month} are zero or negative balance, Other selected payouts have been approved.\n`;
          });

          sap.m.MessageBox.warning(message, {
            icon: MessageBox.Icon.WARNING,
            title: "Warning",
            actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
            onClose: function (oAction) {
              if (oAction === MessageBox.Action.OK) {
                BusyIndicator.show(0);

                jQuery.ajax({
                  type: "POST",
                  headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                  },
                  contentType: "application/json",
                  url: that.URL + `/updateapprovalstatus`,
                  dataType: "json",
                  data: JSON.stringify(output),
                  contentType: "application/json",
                  success: function (data) {
                    console.log("data", data);
                    that.onLoadLogs();
                    BusyIndicator.hide();
                    let oPayLoad = {
                      sMode: "NEW",
                      sDescription: `Status change for Payout ID ${pay_id} was approved and updated to "Paid Out".`,
                      sOldValue: "Review Pending",
                      sNewValue: "Paid Out",
                    };

                     that.onPostAuditLogs(oPayLoad)
                  },
                  error: function (e) {
                    BusyIndicator.hide();
                    console.log("error", e);
                    MessageBox.error(e.responseText);
                  },
                });
              }
            },
          });
        } else {
          sap.m.MessageBox.information("Do you want to approve the selected Payout IDs ?", {
            // icon: MessageBox.Icon.WARNING,
            title: "Information",
            actions: [MessageBox.Action.OK],
            onClose: function (oAction) {
              if (oAction === MessageBox.Action.OK) {
                BusyIndicator.show(0);

                jQuery.ajax({
                  type: "POST",
                  headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                  },
                  contentType: "application/json",
                  url: that.URL + `/updateapprovalstatus`,
                  dataType: "json",
                  data: JSON.stringify(output),
                  contentType: "application/json",
                  success: function (data) {
                    console.log("data", data);
                    that.onLoadLogs();
                    BusyIndicator.hide();
                    let oPayLoad = {
                      sMode: "NEW",
                      sDescription: `Status change for Payout ID ${pay_id} was approved and updated to "Paid Out".`,
                      sOldValue: "Review Pending",
                      sNewValue: "Paid Out",
                    };

                     that.onPostAuditLogs(oPayLoad)
                  },
                  error: function (e) {
                    BusyIndicator.hide();
                    console.log("error", e);
                    MessageBox.error(e.responseText);
                  },
                });
              }
            },
          });
        }
        
      },

      onSaveReject: function () {
        let that = this;
        let table = that.byId("approvalreject");

        let rowCount = table.getBinding("rows").getLength();
        let approval_list = [];
        let pay_id = [];
        //console.log("table", table);
        // Loop through all the rows
        for (let i = 0; i < rowCount; i++) {
          // Get the context path of the row
          let context = table.getContextByIndex(i);
          let data = context.getObject();
          // Access the row (rows[i] will give you the DOM element)
          // let row = table.getRows()[i];

          // // Access the cells of the row
          // let cells = row.getCells();

          // Assuming the input field is at a specific index, e.g., index 12
          let input = table.getRows()[i].getCells()[12].getValue();

          //console.log("data", input);
          // Assuming the data structure has 'ID' and 'PROCESS_ID' properties
          const ids = data.ID;
          const processid = data.PROCESS_ID;
          const reason = input;
          let payoutID = data.PAYOUT_ID;
          pay_id.push(payoutID);
          //console.log("reason", reason);
          that.processid = processid;
          approval_list.push({
            id: parseInt(ids),
            status: true,
            reason: reason,
            process_id: processid,
            payoutid: payoutID
          });
        }
        //console.log("approvals", approvals);

        let output = {
          approval_list: approval_list,
          status_type: "reject",
          payout_ids: pay_id,
          approval_by: that.globalModel.userinfoo,
        };

        sap.m.MessageBox.show(
          "Do you want to reject this ID?",
          sap.m.MessageBox.Icon.QUESTION,
          "Confirmation",
          [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
          function (oAction) {
            if (oAction === sap.m.MessageBox.Action.YES) {
              BusyIndicator.show(0);
              jQuery.ajax({
                type: "POST",
                headers: {
                  auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                },
                contentType: "application/json",
                url: that.URL + `/updateapprovalstatus`,
                dataType: "json",
                data: JSON.stringify(output),
                contentType: "application/json",
                success: function (data) {
                  console.log("data", data);
                  that.onLoadLogs();
                  BusyIndicator.hide();

                  let oPayLoad = {
                    sMode: "NEW",
                    sDescription: `Status change for Payout ID ${pay_id} was rejected and reverted to "Active".`,
                    sOldValue: "Review Pending",
                    sNewValue: "Active",
                  };

                  that.onPostAuditLogs(oPayLoad);
                },
                error: function (e) {
                  BusyIndicator.hide();
                  console.log("error", e);
                  MessageBox.error(e.responseText);
                },
              });
            }
          }
        );
        // Destroy the dialog fragment
        this.byId("RejectReasons").destroy();
        // Reset the popover dialog
        this.pErrorLogPopover = undefined;
      },

      onLoadLogs: function () {
        let that = this;
        let processid = that.globalModel.processid;
        if (processid) {
          BusyIndicator.show(0);
          jQuery.ajax({
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url: that.URL + `/getwfapprovallist/?PROCESSID=${processid}`,
            dataType: "json",
            success: function (data) {
              data.data.sort(
                (a, b) => new Date(b.APPROVAL_AT) - new Date(a.APPROVAL_AT)
              );
              data.data.map((element) => {
                // if (element.APPROVAL_STATUS == null) {
                //   element.APPROVAL_STATUS = "Review Pending";
                // }
                // if (element.PAYOUT_CURRENT_BALANCE == 0 || element.PAYOUT_CURRENT_BALANCE.includes("$ -") == true) {
                // 	element.APPROVAL_STATUS = "Review Pending"
                // } else if (element.APPROVAL_STATUS == null) {
                // 	element.APPROVAL_STATUS = "Activee"
                // }
                if (element.APPROVAL_AT) {
                  var date = element.APPROVAL_AT.toString();
                  var dataArray = date.split("");
                  var format =
                    dataArray[5] +
                    "" +
                    dataArray[6] +
                    "" +
                    dataArray[4] +
                    "" +
                    dataArray[8] +
                    "" +
                    dataArray[9] +
                    "" +
                    dataArray[7] +
                    "" +
                    dataArray[0] +
                    "" +
                    dataArray[1] +
                    "" +
                    dataArray[2] +
                    "" +
                    dataArray[3] +
                    "" +
                    dataArray[10] +
                    "" +
                    dataArray[11] +
                    "" +
                    dataArray[12] +
                    "" +
                    dataArray[13] +
                    "" +
                    dataArray[14] +
                    "" +
                    dataArray[15] +
                    "" +
                    dataArray[16] +
                    "" +
                    dataArray[17] +
                    "" +
                    dataArray[18];
                  element.APPROVAL_AT = format.toString();
                }

                if (element.PERIOD) {
                  var date = element.PERIOD.toString();
                  var dataArray = date.split("-");
                  var format = dataArray[0] + "/" + dataArray[1];
                  element.PERIOD = format.toString();
                }
              });
              BusyIndicator.hide();
              // let oModelFinalRecap = new JSONModel(data.data);
              // that.getView().setModel(oModelFinalRecap, "oModelFinalRecap");
              // console.log("oModelFinalRecap", oModelFinalRecap);

              var Reject = data.data.filter(
                // (item) => item.APPROVAL_BY != null
                (item) => item.APPROVAL_STATUS === "Active" && item.APPROVAL_BY
              );
              //console.log("Reject", Reject);
              that.byId("rejected").setCount(Reject.length);
              var alldata = data.data.filter(
                (item) =>
                  (item.APPROVAL_STATUS === "Active" ||
                    item.APPROVAL_STATUS === "Review Pending") &&
                  (item.APPROVAL_BY === "" || item.APPROVAL_BY === null)
              );
              var pending = data.data.filter(
                (item) =>
                  (item.APPROVAL_STATUS === "Review Pending") &&
                  (item.APPROVAL_BY === "" || item.APPROVAL_BY === null)
              );
              // Pending.forEach(item => {
              // 	const balance = parseFloat(item.PAYOUT_CURRENT_BALANCE.replace(/[,$]/g, ''));
              // 	item.APPROVAL_STATUS = balance <= 0 ? "Review Pending" : "Active";
              //   });
              that.byId("pending").setCount(pending.length);
              that.byId("all").setCount(alldata.length);
              var paidOut = data.data.filter(
                (item) => item.APPROVAL_STATUS === "Paid out"
              );
              that.byId("approved").setCount(paidOut.length);
              var oModelReject = new JSONModel(Reject);
              that.getView().setModel(oModelReject, "oModelReject");
              var oModelPending = new JSONModel(pending);
              that.getView().setModel(oModelPending, "oModelPending");
              //console.log("oModelPending", oModelPending);
              var oModelApprove = new JSONModel(paidOut);
              that.getView().setModel(oModelApprove, "oModelApprove");
              var oModelAllData = new JSONModel(alldata);
              that.getView().setModel(oModelAllData, "oModelAllData");
            },
            error: function (e) {
              BusyIndicator.hide();
              console.log("error", e);
            },
          });
        } else {
          BusyIndicator.show(0);
          jQuery.ajax({
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url: that.URL + "/getwfapprovallist",
            dataType: "json",
            success: function (data) {
              data.data.sort(
                (a, b) => new Date(b.APPROVAL_AT) - new Date(a.APPROVAL_AT)
              );
              data.data.map((element) => {
                // if (element.APPROVAL_STATUS == null) {
                //   element.APPROVAL_STATUS = "Review Pending";
                // }
                // if (element.PAYOUT_CURRENT_BALANCE == 0 || element.PAYOUT_CURRENT_BALANCE.includes("$ -") == true) {
                // 	element.APPROVAL_STATUS = "Review Pending"
                // } else if (element.APPROVAL_STATUS == null) {
                // 	element.APPROVAL_STATUS = "Activee"
                // }
                if (element.APPROVAL_AT) {
                  var date = element.APPROVAL_AT.toString();
                  var dataArray = date.split("");
                  var format =
                    dataArray[5] +
                    "" +
                    dataArray[6] +
                    "" +
                    dataArray[4] +
                    "" +
                    dataArray[8] +
                    "" +
                    dataArray[9] +
                    "" +
                    dataArray[7] +
                    "" +
                    dataArray[0] +
                    "" +
                    dataArray[1] +
                    "" +
                    dataArray[2] +
                    "" +
                    dataArray[3] +
                    "" +
                    dataArray[10] +
                    "" +
                    dataArray[11] +
                    "" +
                    dataArray[12] +
                    "" +
                    dataArray[13] +
                    "" +
                    dataArray[14] +
                    "" +
                    dataArray[15] +
                    "" +
                    dataArray[16] +
                    "" +
                    dataArray[17] +
                    "" +
                    dataArray[18];
                  element.APPROVAL_AT = format.toString();
                }

                if (element.PERIOD) {
                  var date = element.PERIOD.toString();
                  var dataArray = date.split("-");
                  var format = dataArray[0] + "/" + dataArray[1];
                  element.PERIOD = format.toString();
                }
              });
              BusyIndicator.hide();
              // let oModelFinalRecap = new JSONModel(data.data);
              // that.getView().setModel(oModelFinalRecap, "oModelFinalRecap");
              // console.log("oModelFinalRecap", oModelFinalRecap);

              var Reject = data.data.filter(
                // (item) => item.APPROVAL_BY != null
                (item) => item.APPROVAL_STATUS === "Active" && item.APPROVAL_BY
              );
              //console.log("Reject", Reject);
              that.byId("rejected").setCount(Reject.length);
              var alldata = data.data.filter(
                (item) =>
                  (item.APPROVAL_STATUS === "Active" ||
                    item.APPROVAL_STATUS === "Review Pending") &&
                  (item.APPROVAL_BY === "" || item.APPROVAL_BY === null)
              );
              var pending = data.data.filter(
                (item) =>
                  (item.APPROVAL_STATUS === "Review Pending") &&
                  (item.APPROVAL_BY === "" || item.APPROVAL_BY === null)
              );
              // Pending.forEach(item => {
              // 	const balance = parseFloat(item.PAYOUT_CURRENT_BALANCE.replace(/[,$]/g, ''));
              // 	item.APPROVAL_STATUS = balance <= 0 ? "Review Pending" : "Active";
              //   });
              that.byId("pending").setCount(pending.length);
              that.byId("all").setCount(alldata.length);
              var paidOut = data.data.filter(
                (item) => item.APPROVAL_STATUS === "Paid out"
              );
              that.byId("approved").setCount(paidOut.length);
              var oModelReject = new JSONModel(Reject);
              that.getView().setModel(oModelReject, "oModelReject");
              var oModelPending = new JSONModel(pending);
              that.getView().setModel(oModelPending, "oModelPending");
              //console.log("oModelPending", oModelPending);
              var oModelApprove = new JSONModel(paidOut);
              that.getView().setModel(oModelApprove, "oModelApprove");
              var oModelAllData = new JSONModel(alldata);
              that.getView().setModel(oModelAllData, "oModelAllData");
            },
            error: function (e) {
              BusyIndicator.hide();
              console.log("error", e);
            },
          });
        }
      },
      onChangeMethod: function (oEvent) {
        var oSelectedBox = oEvent.getParameters().selectedItem.getText();
        if (oSelectedBox == "Management Approval") {
          var oNextUIState = "OneColumn";
          this.getOwnerComponent()
            .getRouter()
            .navTo("RouteMonthlyProcessJob", { layout: oNextUIState });
          this.getView()
            .byId("methodApproval")
            .setSelectedKey("Management Approval");
          this.getView().byId("methodApproval").setText("Management Approval");
          // this.getView().byId("treeTable").setVisible(true);
          // this.getView().byId("idIconTabBarStretchContent").setVisible(false);
          // this.getView().byId("filterSource").setVisible(true);
          // this.getView().byId("filterGroupid").setVisible(true);
        } else if (oSelectedBox == "Status Review") {
          // this.getView().byId("treeTable").setVisible(false);
          // this.getView().byId("idIconTabBarStretchContent").setVisible(true);
          // this.getView().byId("filterSource").setVisible(false);
          // this.getView().byId("filterGroupid").setVisible(false);
          // this.onInitial();
          // var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
          // oRouter.navTo("RouteApproval");
        }
      },

      onRouteMatched: function () {
        this.getView().byId("methodApproval").setSelectedKey("Status Review");
        this.getView().byId("methodApproval").setText("Status Review");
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
            console.log("e.res", e.responseText);
            MessageBox.error(e.responseText);
          },
        });
      },

      fillMonths: function (minMonth, maxMonth) {
        const result = [];
        let [minMM, minYYYY] = minMonth.split("/").map(Number);
        let [maxMM, maxYYYY] = maxMonth.split("/").map(Number);

        while (minYYYY < maxYYYY || (minYYYY === maxYYYY && minMM <= maxMM)) {
          // Format month and year as MM/YYYY
          result.push(`${String(minMM).padStart(2, "0")}/${minYYYY}`);

          // Increment the month
          minMM++;
          if (minMM > 12) {
            minMM = 1; // Reset to January
            minYYYY++; // Increment the year
          }
        }

        return result;
      },

      // const minMonth = "01/2022";
      // const maxMonth = "08/2022";

      // const months = fillMonths(minMonth, maxMonth);
      // console.log(months);
    });
  }
);
